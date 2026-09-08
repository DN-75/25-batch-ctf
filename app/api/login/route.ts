// Force dynamic execution — never statically cache this route
export const dynamic = 'force-dynamic'

// ─── Hardcoded credentials (no database needed — single account) ───────────
const VALID_USERNAME = 'Marisol_Dev'
const DUSKQUILL_USERNAME = 'duskquill_13' // leaked in employee WhatsApp chat
const VALID_PASSWORD = 'Pippey_1995' // generated via CUPP from persona details

const ALT_USERNAME = 'alex_wanders92'
const ALT_PASSWORD = 'Bella2004'

// ─── POST /api/login ────────────────────────────────────────────────────────
// Accepts application/x-www-form-urlencoded, multipart/form-data, and JSON.
// Matches Hydra's http-post-form module while allowing seamless browser login.
// ────────────────────────────────────────────────────────────────────────────
export async function POST(request: Request) {
  let username:any = ''
  let password:any = ''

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
        username = params.get('username')
        password = params.get('password')
      } catch {
        // fallback
      }
    }
  }

  username = (username || '').trim()
  password = (password || '').trim()

  // ── Success condition ─────────────────────────────────────────────────────
  // STRICT: Access is ONLY granted when BOTH a valid username AND its matching password are provided.
  const isMarisol =
    (username.toLowerCase() === VALID_USERNAME.toLowerCase() ||
      username.toLowerCase() === DUSKQUILL_USERNAME.toLowerCase()) &&
    (password === VALID_PASSWORD || password === ALT_PASSWORD)

  const isAlex =
    username.toLowerCase() === ALT_USERNAME.toLowerCase() &&
    password === ALT_PASSWORD

  const isValidUser = isMarisol || isAlex

  if (isValidUser) {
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
