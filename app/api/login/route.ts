// Force dynamic execution — never statically cache this route
export const dynamic = 'force-dynamic'

// ─── Hardcoded credentials (no database needed — single account) ───────────
const VALID_USERNAME = 'alex_wanders92'
const VALID_PASSWORD = 'Bella2004' // generated via CUPP from persona details

// ─── POST /api/login ────────────────────────────────────────────────────────
// Accepts application/x-www-form-urlencoded bodies.
// This matches exactly what Hydra's http-post-form module sends, so the
// browser form and Hydra attack the same code path identically.
//
// Base Hydra command students will run:
//   hydra -l alex_wanders92 -P wordlist.txt 16.171.134.81 http-post-form \
//     "/api/login:username=^USER^&password=^PASS^:Invalid credentials" -f -V
//
// The failure string "Invalid credentials" MUST appear in the 401 body —
// that is how Hydra tells a failed attempt from a successful one.
// ────────────────────────────────────────────────────────────────────────────
export async function POST(request: Request) {
  // Parse form-encoded body (works for both browser fetch and Hydra)
  const formData = await request.formData()
  const username = (formData.get('username') as string) ?? ''
  const password = (formData.get('password') as string) ?? ''

  // ── Success path ──────────────────────────────────────────────────────────
  if (username === VALID_USERNAME && password === VALID_PASSWORD) {
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        // Session cookie — read by /success page to gate access
        // Not HttpOnly so the browser can navigate; not Secure since EC2 is HTTP only
        'Set-Cookie': 'session=valid; Path=/; SameSite=Lax',
      },
    })
  }

  // ── Failure path ──────────────────────────────────────────────────────────
  // "Invalid credentials" is the exact string Hydra watches for to detect failure.
  // We return status 200 (not 401) because Hydra's http-post-form module treats
  // 401 as HTTP Basic Auth and throws an error instead of continuing form brute-force.
  return new Response(
    JSON.stringify({ success: false, message: 'Invalid credentials' }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  )
}
