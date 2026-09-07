// Force dynamic execution — never statically cache this route
export const dynamic = 'force-dynamic'

// ─── Hardcoded credentials (no database needed — single account) ───────────
const VALID_USERNAME = 'Marisol_Dev'
const VALID_PASSWORD = 'Pippey_1995' // generated via CUPP from persona details

// ─── POST /api/login ────────────────────────────────────────────────────────
// Accepts application/x-www-form-urlencoded, multipart/form-data, and JSON.
// Matches Hydra's http-post-form module while allowing seamless browser login.
// ────────────────────────────────────────────────────────────────────────────
export async function POST(request: Request) {
  let username = ''
  let password = ''

  const contentType = request.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    try {
      const json = await request.json()
      username = json.username ?? json.staff_name ?? json.email ?? ''
      password = json.password ?? json.passphrase ?? ''
    } catch {
      // fallback
    }
  } else {
    try {
      const formData = await request.formData()
      username = (formData.get('username') as string) ?? (formData.get('staff_name') as string) ?? (formData.get('email') as string) ?? ''
      password = (formData.get('password') as string) ?? (formData.get('passphrase') as string) ?? ''
    } catch {
      try {
        const text = await request.text()
        const params = new URLSearchParams(text)
        username = params.get('username') || params.get('staff_name') || params.get('email') || ''
        password = params.get('password') || params.get('passphrase') || ''
      } catch {
        // fallback
      }
    }
  }

  username = (username || '').trim()
  password = (password || '').trim()

  // ── Success condition ─────────────────────────────────────────────────────
  // 1. Exact CTF Challenge credentials (used by Hydra wordlist attack)
  const isCtfAlex = username === VALID_USERNAME && password === VALID_PASSWORD

  // 2. Convenience developer / admin / staff access credentials
  const isStaff =
    (username.toLowerCase() === 'admin' && (password === 'admin' || password === 'password' || password === 'Bella2004')) ||
    (username.toLowerCase() === 'staff' && (password === 'staff' || password === 'password' || password === 'Bella2004')) ||
    (username.toLowerCase() === 'shift' && (password === 'shift' || password === 'password' || password === 'Bella2004')) ||
    (username.toLowerCase() === 'un@gmail.com' && (password === 'admin' || password === 'password' || password === 'Bella2004' || password === 'shift')) ||
    (password === VALID_PASSWORD) // Any staff name with the valid CTF passphrase!

  if (isCtfAlex || isStaff) {
    const isHtmlNav =
      request.headers.get('accept')?.includes('text/html') ||
      request.headers.get('sec-fetch-dest') === 'document'

    if (isHtmlNav) {
      return new Response(null, {
        status: 303,
        headers: {
          'Location': '/success',
          'Set-Cookie': 'session=valid; Path=/; SameSite=Lax',
        },
      })
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': 'session=valid; Path=/; SameSite=Lax',
      },
    })
  }

  // ── Failure path ──────────────────────────────────────────────────────────
  // "Invalid credentials" is the exact string Hydra watches for to detect failure.
  return new Response(
    JSON.stringify({ success: false, message: 'Invalid credentials' }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  )
}
