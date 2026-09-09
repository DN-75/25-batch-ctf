# Implementation Plan — k6 Load Testing & Live EC2 Monitoring

## What We Are Building

A comprehensive load-testing and live performance monitoring setup to validate whether the AWS EC2 instance (`t3.small`, 2 vCPU, 2GB RAM) can handle 20 students simultaneously brute-forcing the `/api/login` endpoint with Hydra during the live cybersecurity workshop. We are creating a custom k6 load-testing script running on a client machine (local Windows or Kali) to simulate 20 concurrent Virtual Users (VUs) generating high-frequency `application/x-www-form-urlencoded` login attempts, paired with a live multi-pane terminal monitoring workflow on EC2 (`pm2 monit`, `htop`, and connection tracking) to observe CPU spikes, memory consumption, and Node.js event-loop latency in real time.

---

## Language We Agreed On

- **20 Concurrent Users (Hydra Emulation):** Modeled in k6 as 20 Virtual Users (VUs) sending back-to-back form-encoded HTTP POST requests with 50ms–100ms pacing, generating a sustained throughput of approximately 100–250 requests/sec.
- **Client-Side Test Runner:** k6 is installed and executed from your local machine (Windows / Kali), pointing externally at `http://16.171.134.81/api/login`, ensuring test runner compute does not pollute EC2 server metrics.
- **Live EC2 Monitoring:** Real-time, sub-second terminal observability on EC2 using `pm2 monit` (Node.js heap & event loop delay) alongside `htop` (system CPU/memory), bypassing CloudWatch's 1-to-5 minute metrics delay.

---

## Decisions Made

| Decision | What Was Decided | Reasoning |
|---|---|---|
| **Test Profile** | 20 VUs sustained for 2 minutes (with 15s ramp-up/ramp-down) | Matches the workshop reality where ~20 students run Hydra concurrently during the 25-minute brute-force segment. |
| **Payload Structure** | Random credentials from a mock list + occasional target credentials sent as `application/x-www-form-urlencoded` | Exact match to Hydra's `http-post-form` wire protocol and tests both 200 failure and 200 success paths in Next.js. |
| **Monitoring Tools** | Split SSH terminal with `pm2 monit` + `htop` + Nginx connection checks | Lightweight, zero extra dependencies on EC2, gives immediate real-time feedback on event-loop lag and RAM spikes. |
| **Success / Health Threshold** | P95 latency < 500ms, 0% dropped/5xx requests, Node.js heap < 400MB, CPU < 90% | Confirms the Next.js process on `t3.small` will remain responsive without locking up or triggering OS Out-Of-Memory (OOM) kills. |

---

## Assumptions

- Next.js is running via PM2 (`ctf-login` / `ctf-app`) behind Nginx on port 80 at `16.171.134.81`.
- Port 80 is open to your testing IP in the AWS EC2 Security Group.
- k6 can be installed locally on Windows (via winget/choco/installer) or on Kali (via `apt install k6`).
- CPU credit balance on the EC2 `t3.small` instance is adequate (not in a burst-exhausted throttle state).

---

## How to Build and Execute

### Step 1: Install k6 on the Testing Machine (Local Windows or Kali)

**On Windows (PowerShell):**
```powershell
# Using winget:
winget install k6 --source winget

# Or using Chocolatey:
choco install k6
```

**On Kali Linux / Ubuntu:**
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt update
sudo apt install -y k6
```

---

### Step 2: Create the k6 Load Testing Script (`load-test.js`)

Create a dedicated script `load-test.js` in the project root:

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate } from 'k6/metrics';

// Custom metrics
const failedLogins = new Counter('failed_logins');
const successfulLogins = new Counter('successful_logins');
const errorRate = new Rate('http_errors');

export const options = {
  scenarios: {
    hydra_simulation: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '15s', target: 20 },  // Ramp up to 20 students
        { duration: '2m',  target: 20 },  // 20 students actively attacking
        { duration: '15s', target: 0 },   // Ramp down
      ],
      gracefulRampDown: '5s',
    },
  },
  thresholds: {
    // 95% of requests must complete under 500ms
    http_req_duration: ['p(95)<500'],
    // Less than 1% HTTP error rate (5xx or connection drops)
    http_errors: ['rate<0.01'],
  },
};

const TARGET_URL = 'http://16.171.134.81/api/login';

// Sample mock passwords to emulate Hydra cycling through a wordlist
const passwords = [
  'admin123', 'password', 'welcome', '12345678', 'shift2024',
  'qwerty', 'letmein', 'football', 'monkey', 'secret',
  'Pippey_1995', // The actual target password
];

export default function () {
  // Pick random password from wordlist
  const selectedPassword = passwords[Math.floor(Math.random() * passwords.length)];
  
  // Format as application/x-www-form-urlencoded (matches Hydra http-post-form)
  const payload = {
    username: 'Marisol_Dev',
    password: selectedPassword,
  };

  const params = {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'Hydra-k6-Sim/1.0',
    },
  };

  const res = http.post(TARGET_URL, payload, params);

  // Check HTTP response code
  const isOk = check(res, {
    'status is 200': (r) => r.status === 200,
    'has valid response body': (r) => r.body && r.body.length > 0,
  });

  if (!isOk) {
    errorRate.add(1);
  } else {
    errorRate.add(0);
    // Parse response to count successful vs failed attempts
    try {
      const body = JSON.parse(res.body);
      if (body.success === true) {
        successfulLogins.add(1);
      } else {
        failedLogins.add(1);
      }
    } catch (e) {
      errorRate.add(1);
    }
  }

  // Hydra threads submit requests rapidly with minimal backoff
  sleep(0.08); // 80ms sleep between attempts per virtual user
}
```

---

### Step 3: Set Up Live Monitoring on EC2 (Before Starting the Test)

Open **two SSH terminal windows** connected to the EC2 instance (`16.171.134.81`):

#### Terminal 1: PM2 Process & Event Loop Monitoring
```bash
pm2 monit
```
**What to watch:**
- **CPU %:** Should stay reasonably distributed, not pinned at 100%.
- **Memory:** Process heap memory (should stabilize around 80MB–180MB, not continuously climb).
- **Loop latency:** Event loop delay (should stay under 15ms–30ms; spikes >100ms mean Node is choking).

#### Terminal 2: OS-Level Metrics (`htop`)
```bash
htop
```
*(If `htop` is not installed: `sudo apt install -y htop`)*

**What to watch:**
- **CPU Cores:** Both vCPUs on the `t3.small`.
- **Mem / Swp:** Total RAM usage out of 2GB. Swap should stay 0 or minimal.
- **Load average:** Should stay below 3.0.

#### Optional Terminal 3 (Check active socket connections):
```bash
watch -n 1 'ss -s && echo "--- Nginx Connections ---" && ss -tn src :80 | wc -l'
```

---

### Step 4: Execute the Load Test

From your client machine (where k6 is installed):

```bash
k6 run load-test.js
```

---

### Step 5: Metric Evaluation & Pass/Fail Criteria

After the 2.5-minute run completes, verify the output report:

| Metric | Target | Health Indicator |
|---|---|---|
| `http_req_failed` | `0.00%` | No 502/504 Bad Gateway from Nginx or connection refused. |
| `http_req_duration (p95)` | `< 500ms` | Fast response times even with 20 parallel attackers. |
| `iterations / req/s` | `120 - 250 req/s` | High simulated throughput representative of 20 Hydra users. |
| `pm2 memory` | `< 250MB` | No memory leaks or garbage collection freezes. |
| `htop CPU` | `< 85%` | Instance headroom remains stable under load. |

---

### Step 6: Rollback / Post-Test Cleanup

- Load testing scripts (`load-test.js`) stay locally and do not alter production files on EC2.
- If PM2 memory spiked or stayed elevated after the test, restart the app cleanly:
  ```bash
  pm2 restart all
  ```