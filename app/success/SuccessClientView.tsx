'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
  const router = useRouter()
  const [copied, setCopied] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const flag = 'CTF{br0t3_f0rc3_1s_r34l}'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(flag)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
    }
  }

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await fetch('/api/logout', { method: 'POST' })
    } catch {
      // proceed
    }
    router.push('/')
    router.refresh()
  }

  return (
    <main className="relative min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-zinc-50 bg-dot-pattern flex flex-col items-center justify-center p-4 md:p-8">
      {/* Ambient background blur */}
      <div className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center">
        <div className="w-[600px] h-[600px] rounded-full bg-blue-500/5 blur-[140px]" />
      </div>

      <div className="relative z-10 w-full max-w-3xl space-y-6">
        {/* Main Card */}
        <div className="rounded-3xl p-6 md:p-8 bg-white border border-zinc-200 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.08)] space-y-6">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-100 pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600">
                <ShieldCheck size={28} weight="duotone" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-semibold tracking-wider text-emerald-600 uppercase">
                    Developer Session Verified
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900">
                  Access Granted // shit pvt LTD
                </h1>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-mono font-medium text-emerald-700">
              <Fingerprint size={14} />
              Session Validated
            </div>
          </div>

          {/* Subtext */}
          <div className="space-y-2">
            <p className="text-base text-zinc-800 font-medium">
              Welcome, <span className="font-mono text-blue-600 font-semibold">alex_wanders92</span>. Developer console privileges unlocked.
            </p>
            <p className="text-sm text-zinc-600 leading-relaxed font-normal">
              Automated dictionary traversal penetrated the login endpoint without encountering lockout thresholds or CAPTCHA challenges.
              This demonstrates why unthrottled post-form authentication pipelines require robust edge rate limiting.
            </p>
          </div>

          {/* Flag Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-zinc-500">
              <span className="flex items-center gap-1.5 font-medium">
                <LockOpen size={14} className="text-emerald-600" />
                Recovered Challenge Flag
              </span>
              <span>Format: CTF&#123;...&#125;</span>
            </div>
            <div className="group relative flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 transition-all duration-200 hover:border-emerald-300">
              <code className="font-mono text-base md:text-xl font-bold tracking-wide text-emerald-900 select-all">
                {flag}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-mono font-semibold text-emerald-800 shadow-sm transition-all hover:bg-emerald-50 active:scale-[0.98]"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-emerald-600" />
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
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <Terminal size={13} className="text-blue-600" />
                Staff Username
              </div>
              <div className="font-mono text-sm font-semibold text-zinc-900">alex_wanders92</div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <Cpu size={13} className="text-emerald-600" />
                Cracked Password
              </div>
              <div className="font-mono text-sm font-bold text-emerald-700">Bella2004</div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <Fingerprint size={13} className="text-indigo-600" />
                Cookie Header
              </div>
              <div className="font-mono text-sm text-zinc-700">session=valid</div>
            </div>
          </div>

          {/* Footer & Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-100 pt-6">
            <div className="text-xs font-mono text-zinc-500">
              shit pvt LTD // Modern Software Engineering Node
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-zinc-900 px-4 py-2.5 text-xs font-mono font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-50"
            >
              <ArrowCounterClockwise size={14} className={loggingOut ? 'animate-spin' : ''} />
              <span>{loggingOut ? 'Resetting Session...' : 'Reset Session & Return to Login'}</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
