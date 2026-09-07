# Implementation Plan — CTF Brute-Force Login Web App

## What We Are Building

A deliberately vulnerable Next.js web application hosted on an AWS EC2 instance for a beginner cybersecurity session. The app has two pages — a login page and a success/flag page — plus one API route. Credentials are hardcoded in the backend (no database needed). The login route accepts `application/x-www-form-urlencoded` POST bodies so Hydra's `http-post-form` module works out of the box. No rate limiting, no lockout, no CAPTCHA — those absences are the lesson. The instance is locked to the venue IP range and torn down immediately after the session.

---

## Language We Agreed On

| Term | Agreed Definition |
|---|---|
| **Flag** | The secret string displayed on the success page after a correct login — e.g. `CTF{br0t3_f0rc3_1s_r34l}` |
| **Brute force** | Automated trial of many passwords against a single username using Hydra |
| **Hardcoded credentials** | Username and password stored as constants directly in the route handler source — no database, no `.env` secrets file |
| **Success page** | The `/success` route, only reachable by carrying a valid login token cookie set by the API |
| **Form-encoded body** | `application/x-www-form-urlencoded` — the format Hydra's `http-post-form` module sends |

---

## Decisions Made

| Decision | What Was Decided | Reasoning |
|---|---|---|
| **Database?** | ❌ No database. Credentials hardcoded in the route. | Only one account exists. A database adds zero value and increases setup complexity. Hardcoding is deliberate and correct here. |
| **Body format** | `application/x-www-form-urlencoded` (not JSON) | Hydra's `http-post-form` sends form-encoded bodies. A JSON endpoint breaks Hydra's default syntax and costs debugging time live. |
| **Success page gating** | Server-set cookie checked on page load via `cookies()` from `next/headers` | Prevents students from navigating directly to `/success` without cracking the password. |
| **Hosting** | AWS EC2 t3.small (2GB RAM), Ubuntu 22.04 | Full control — no third-party WAF, no Vercel bot protection that could throttle Hydra's rapid failed-login POSTs. |
| **Process manager** | pm2 running `next start` | Survives SSH disconnects; easy to restart if the demo app crashes mid-session. |
| **Port/TLS** | HTTP on port 80 via nginx reverse proxy → Next.js on 3000 | TLS is unnecessary for a session-locked, throw-away instance. Hydra command uses `http-post-form` not `https-post-form`. |

---

## Assumptions

- Students run Hydra from machines on the venue network (security group only allows venue IP range).
- The target username `alex_wanders92` is given to students — only the password is unknown.
- The password is something CUPP will generate from the fake persona details (e.g. `Bella2004`).
- App is torn down immediately after the session — no production hardening needed.
- Next.js App Router (already scaffolded in this project).

---

## File Structure

```
app/
├── layout.tsx              (existing — update title/metadata)
├── globals.css             (existing — keep or restyle)
├── page.tsx                → REPLACE with Login Page
├── success/
│   └── page.tsx            → NEW  Success / Flag Page
└── api/
    └── login/
        └── route.ts        → NEW  Login API Route Handler
```

---

## Page & Route Specs

### 1. Login Page — `app/page.tsx`

**Purpose:** The attack surface. Students point Hydra at this page's API endpoint.

**Visual Elements:**
- Full-page centered layout (dark terminal aesthetic fits CTF mood, or clean corporate — your choice)
- Page `<title>`: `Admin Portal — SecureCorp`  *(looks like a real target, adds realism)*
- Logo/header: `SecureCorp Internal Portal` or similar fake company name
- Login form:
  - `<input name="username" type="text" placeholder="Username" />`
  - `<input name="password" type="password" placeholder="Password" />`
  - `<button type="submit">Log In</button>`
- Error message area: shows `"Invalid credentials. Please try again."` on failed login
- No forgot-password link, no signup link — stripped down to essentials

**Behavior (client-side):**
1. On submit, JavaScript sends a `fetch` POST to `/api/login` with `Content-Type: application/x-www-form-urlencoded` body: `username=...&password=...`
2. On `200 OK` from API → redirect browser to `/success`
3. On `401` from API → show error message in the error area
4. Show a subtle loading state on the button while the request is in flight

> **Critical:** The fetch must send `Content-Type: application/x-www-form-urlencoded`, not JSON. This matches what Hydra sends, so the same route handles both the browser form and Hydra attacks identically.

**What NOT to include:**
- No CAPTCHA
- No rate limiting UI
- No lockout messages

---

### 2. Login API Route — `app/api/login/route.ts`

**Purpose:** The actual validation logic. This is what Hydra hammers.

**Method:** `POST` only

**Hardcoded credentials (in the file itself):**
```ts
const VALID_USERNAME = 'alex_wanders92'
const VALID_PASSWORD = 'Bella2004'   // set to your CUPP-generated value
```

**Request parsing:**
```ts
const formData = await request.formData()
const username = formData.get('username') as string
const password = formData.get('password') as string
```

**Logic:**
1. Parse the `application/x-www-form-urlencoded` body using `request.formData()`
2. Compare `username` and `password` against the hardcoded constants (case-sensitive, exact match)
3. **On success (`username === VALID_USERNAME && password === VALID_PASSWORD`):**
   - Set a cookie: `session=valid`
   - Return HTTP `200` with JSON `{ success: true }`
4. **On failure:**
   - Return HTTP `200` with JSON `{ success: false, message: 'Invalid credentials' }`
   - Must return `200` (not `401`), because Hydra's `http-post-form` module treats `401` as HTTP Basic Auth and aborts with an error
   - **No delay added** — delay would slow Hydra and confuse the demo

**Hydra failure string:**
The string Hydra uses to detect a failed login must appear in the failure response body.
Use `"Invalid credentials"` — this matches the Hydra command:
```bash
hydra -l alex_wanders92 -P wordlist.txt 16.171.134.81 http-post-form \
  "/api/login:username=^USER^&password=^PASS^:Invalid credentials" -f -V
```

**Full route skeleton:**
```ts
export const dynamic = 'force-dynamic'

const VALID_USERNAME = 'alex_wanders92'
const VALID_PASSWORD = 'Bella2004'

export async function POST(request: Request) {
  const formData = await request.formData()
  const username = (formData.get('username') as string) ?? ''
  const password = (formData.get('password') as string) ?? ''

  if (username === VALID_USERNAME && password === VALID_PASSWORD) {
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': 'session=valid; Path=/; SameSite=Lax',
      },
    })
  }

  return new Response(
    JSON.stringify({ success: false, message: 'Invalid credentials' }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  )
}
```

> **Note:** `export const dynamic = 'force-dynamic'` prevents Next.js from statically caching the route. Required for any route that must execute at request time.

---

### 3. Success / Flag Page — `app/success/page.tsx`

**Purpose:** The reward. Students reach this page after Hydra finds the password.

**Access gate (Server Component):**
- Import `cookies` from `next/headers`
- Read the `session` cookie set by the API route
- If the cookie is missing or not `valid` → redirect to `/` (the login page)
- This prevents direct URL navigation to `/success` without a valid session

**Visual Elements:**
- Green/gold "success" aesthetic — feels like winning
- Large heading: `🎉 Access Granted`
- Subheading: `Welcome, Alex. You're in.`
- **Flag display** — prominently styled in a monospace code block:
  ```
  CTF{br0t3_f0rc3_1s_r34l}
  ```
  *(Choose your flag string. Keep it memorable for the recap moment.)*
- Short explanatory paragraph:
  > *"Hydra tried every password in the wordlist until one matched. No lockout, no CAPTCHA, no second factor — that's why brute force works."*
- Optional: show the cracked password that was used, for emphasis
- A button or link: `← Back to Login` (for demo resets between students)

**Server Component skeleton:**
```tsx
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function SuccessPage() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')

  if (!session || session.value !== 'valid') {
    redirect('/')
  }

  return (
    <main>
      <h1>🎉 Access Granted</h1>
      <p>Welcome, Alex. You&apos;re in.</p>
      <code>CTF{"{br0t3_f0rc3_1s_r34l}"}</code>
      <p>
        Hydra tried every password in the wordlist until one matched.
        No lockout, no CAPTCHA, no second factor — that&apos;s why brute force works.
      </p>
    </main>
  )
}
```

---

## EC2 / AWS Deployment Steps

### 1. Launch Instance
- **Type:** t3.small (2 vCPU, 2GB RAM)
- **OS:** Ubuntu 22.04 LTS
- **Storage:** 8GB GP3 (default is fine)
- **Security Group (inbound rules):**

| Port | Protocol | Source |
|------|----------|--------|
| 22 | TCP | Your IP only (for setup) |
| 80 | TCP | Venue IP range / CIDR |
| 3000 | TCP | Venue IP range (if skipping nginx) |

> ⚠️ **No port 443** — Hydra uses `http-post-form`, not `https-post-form`. Keep HTTP only.

### 2. Server Setup
```bash
# Connect
ssh -i your-key.pem ubuntu@<ec2-public-ip>

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install pm2 globally
sudo npm install -g pm2

# Install nginx (reverse proxy — optional but recommended)
sudo apt install -y nginx
```

### 3. Deploy the App
```bash
# On your local machine — copy the project
scp -i your-key.pem -r ./ctf ubuntu@<ec2-ip>:~/ctf

# On the EC2 instance
cd ~/ctf
npm install
npm run build
pm2 start "npm run start" --name ctf-app
pm2 save
pm2 startup   # follow the printed command to enable auto-start on reboot
```

### 4. nginx Config (port 80 → port 3000)
```nginx
# /etc/nginx/sites-available/ctf
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
```bash
sudo ln -s /etc/nginx/sites-available/ctf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### 5. End-to-End Pre-Event Test (do this before the session)
```bash
# Confirm correct login returns 200 + cookie
curl -X POST http://<ec2-ip>/api/login \
  -d "username=alex_wanders92&password=Bella2004" \
  -v
# Expected: HTTP 200 + Set-Cookie: session=valid

# Confirm wrong password returns 200 + failure string
curl -X POST http://<ec2-ip>/api/login \
  -d "username=alex_wanders92&password=wrongpassword"
# Expected: HTTP 200 + body contains "Invalid credentials"

# Full pipeline test — run Hydra yourself before the event (base command)
hydra -l alex_wanders92 -P wordlist.txt 16.171.134.81 http-post-form \
  "/api/login:username=^USER^&password=^PASS^:Invalid credentials" -f -V
# Expected: Hydra finds Bella2004 within the time budget and exits immediately
```

### 6. Updating the App After Git Push (Method 1)

When you push new changes to your GitHub repository, update the EC2 instance using either of the following options:

#### Option A: Manual Pull & Rebuild via SSH
```bash
# SSH into EC2
ssh -i your-key.pem ubuntu@<ec2-ip>

# Pull, build, and restart
cd ~/ctf
git pull origin main
npm install          # Only needed if dependencies changed
npm run build
pm2 restart ctf-app
```

#### Option B: 1-Command Helper Script (`deploy.sh`)
Create a helper script once on EC2:
```bash
nano ~/ctf/deploy.sh
```
Add:
```bash
#!/bin/bash
set -e
echo "🚀 Pulling latest changes from GitHub..."
git pull origin main

echo "📦 Installing dependencies..."
npm install

echo "🔨 Building Next.js application..."
npm run build

echo "🔄 Restarting application with PM2..."
pm2 restart ctf-login

echo "✅ Deployment complete!"
```
Make it executable:
```bash
chmod +x ~/ctf/deploy.sh
```
Now, whenever you push changes, simply run:
```bash
~/ctf/deploy.sh
```

### 7. Post-Event Teardown
```bash
# AWS Console → EC2 → Instances → Select → Instance State → Terminate
# OR via CLI:
aws ec2 terminate-instances --instance-ids <instance-id>
```

---

## Build Order (Ordered Checklist)

1. `[ ]` Replace `app/page.tsx` — build the login page UI with form, error state, and `fetch` POST with form-encoded body
2. `[ ]` Create `app/api/login/route.ts` — hardcoded credentials, `formData()` parsing, cookie on success, `"Invalid credentials"` in failure body
3. `[ ]` Create `app/success/page.tsx` — server component, cookie gate → redirect, flag display
4. `[ ]` Update `app/layout.tsx` — set page title to `Admin Portal — SecureCorp`
5. `[ ]` Run locally: `npm run dev` — test login form in browser, confirm success page redirect, confirm direct nav to `/success` bounces to login
6. `[ ]` Test with `curl` locally — confirm form-encoded POST returns `200` with cookie and `200` with `"Invalid credentials"`
7. `[ ]` Run Hydra locally against `localhost:3000` — confirm it cracks the password
8. `[ ]` Build: `npm run build` — confirm clean build, no TypeScript errors
9. `[ ]` Provision EC2, configure security group to venue IP range only
10. `[ ]` Deploy, configure nginx/pm2, smoke test with `curl` against EC2 public IP
11. `[ ]` Full Hydra pipeline test against EC2 — time it to confirm it completes within the 25-minute slot
12. `[ ]` Lock down SSH access, note instance ID for teardown

---

## Verification Plan

### Automated checks (before the event)

| Test | Command | Expected Result |
|---|---|---|
| Correct login via curl | `curl -X POST .../api/login -d "username=alex_wanders92&password=Bella2004"` | HTTP 200, `Set-Cookie: session=valid` |
| Wrong password via curl | `curl -X POST .../api/login -d "username=alex_wanders92&password=wrong"` | HTTP 200, body contains `"Invalid credentials"` |
| Hydra crack | Full Hydra command against target | Hydra reports correct password found |
| Direct `/success` access | Navigate to `/success` with no cookie | Redirects to `/` |
| Browser login flow | Submit form with correct credentials | Redirects to `/success`, flag visible |

### Manual checks
- Open the login page in a browser — check it looks presentable on a projector (large font, readable contrast)
- Login with correct credentials from browser — confirm `/success` loads with the flag
- Clear cookies and navigate directly to `/success` — confirm redirect to login
- Run the full CUPP → Hydra pipeline, timed — confirm it completes comfortably within 25 minutes

---

*Blueprint ready.*
