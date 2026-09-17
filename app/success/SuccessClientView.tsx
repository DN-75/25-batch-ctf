'use client'

import { useState } from 'react'
import {
  ShieldCheck,
  LockOpen,
  Copy,
  Check,
  ArrowCounterClockwise,
  Terminal,
  Cpu,
  Fingerprint,
} from '@phosphor-icons/react'

export default function SuccessClientView() {
  const [copied, setCopied] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const flag = 'CTF{l00k_b3h1nd_th3_c0d3}'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(flag)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
    }
  }

  const handleLogout = async (destination = '/login') => {
    setLoggingOut(true)
    try {
      await fetch('/api/logout', { method: 'POST' })
    } catch {
      // proceed
    }
    document.cookie = 'session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax'
    window.location.href = destination
  }

  return (
    <main className="relative min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-black text-white flex flex-col items-center justify-center p-4 md:p-8 font-sans">
      {/* Ambient background blur */}
      <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center">
        <div className="w-[600px] h-[600px] rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      {/* Radial vignette */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.75)_0%,rgba(0,0,0,0)_100%)]" />

      <div className="relative z-10 w-full max-w-2xl space-y-6">
        {/* Main Dark Modal Card */}
        <div className="rounded-2xl p-6 md:p-8 bg-[#121212] border border-[#222] shadow-[0_10px_40px_rgba(0,0,0,0.8)] space-y-6">
          
          {/* Header & Logo */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#222] pb-6">
            <div className="space-y-2">
              <div className="inline-block mb-1">
                <img
                  src="/logo.jpg"
                  alt="SHIFT PVT LTD"
                  className="h-10 w-auto rounded-lg border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.08)]"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold tracking-wider text-emerald-400 uppercase">
                  Clearance Verified
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                Access Granted // SHIFT PVT LTD
              </h1>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-mono font-medium text-emerald-300">
              <Fingerprint size={14} className="text-emerald-400" />
              Session Validated
            </div>
          </div>

          {/* Subtext */}
          <div className="space-y-2 text-sm text-zinc-300 leading-relaxed font-normal">
            <p className="text-base text-zinc-200 font-medium">
              Operator authentication confirmed. Elevated platform clearance unlocked.
            </p>
            <p className="text-zinc-400 text-xs md:text-sm">
              Automated dictionary traversal penetrated the login endpoint without encountering lockout thresholds or CAPTCHA challenges.
              This demonstrates why unthrottled post-form authentication pipelines require robust rate limiting and multi-factor verification.
            </p>
          </div>

          {/* Flag Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-zinc-400">
              <span className="flex items-center gap-1.5 font-medium text-emerald-400">
                <LockOpen size={14} />
                Recovered Challenge Flag
              </span>
              <span>Format: CTF&#123;...&#125;</span>
            </div>
            <div className="group relative flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 transition-all duration-200 hover:border-emerald-500/50">
              <code className="font-mono text-base md:text-xl font-bold tracking-wide text-emerald-300 select-all">
                {flag}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-mono font-semibold text-emerald-300 shadow-sm transition-all hover:bg-emerald-500/25 active:scale-[0.98]"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    <span>Copy Flag</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Diagnostics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="rounded-xl border border-white/5 bg-[#18181b] p-3.5 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Terminal size={13} className="text-blue-400" />
                Target Protocol
              </div>
              <div className="font-mono text-sm font-semibold text-white">HTTP-POST-FORM</div>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#18181b] p-3.5 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Cpu size={13} className="text-emerald-400" />
                Active Node
              </div>
              <div className="font-mono text-sm font-semibold text-emerald-400">SHIFT-NODE-01</div>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#18181b] p-3.5 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Fingerprint size={13} className="text-indigo-400" />
                Session State
              </div>
              <div className="font-mono text-sm text-zinc-300">session=valid</div>
            </div>
          </div>

          {/* Footer & Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#222] pt-6">
            <div className="text-xs font-mono text-zinc-500">
              SHIFT PVT LTD // INTERNAL DEVELOPER NODE
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => handleLogout('/')}
                disabled={loggingOut}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#333] bg-[#1a1a1e] px-3.5 py-2 text-xs font-mono font-medium text-zinc-300 transition-all hover:bg-[#25252b] hover:text-white cursor-pointer"
              >
                Challenge Briefing
              </button>
              <button
                type="button"
                onClick={() => handleLogout('/login')}
                disabled={loggingOut}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#333] bg-[#ededed] px-4 py-2 text-xs font-mono font-semibold text-black shadow-sm transition-all hover:bg-white active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                <ArrowCounterClockwise size={14} className={loggingOut ? 'animate-spin' : ''} />
                <span>{loggingOut ? 'Exiting...' : 'Log Out to Shift Login'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
