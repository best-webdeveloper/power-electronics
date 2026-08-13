'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, ShieldCheck, Clock, KeyRound, Crown, Lock, Info } from 'lucide-react'

export function SecurityModule() {
  const [loading, setLoading] = useState(true)
  const [sessionTimeout, setSessionTimeout] = useState('8 hours')

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        const s = d.settings || {}
        setSessionTimeout(s['security.sessionTimeout'] || '8 hours')
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Role info */}
      <Card className="glass p-5">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <Crown className="h-4 w-4 text-[var(--brand-primary)]" /> Account Role
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border-[var(--brand-primary)]/30">
            <ShieldCheck className="h-3 w-3 mr-1" /> OWNER
          </Badge>
          <span className="text-xs text-[var(--brand-fg)]/50">
            Full access — manage products, content, design, and security.
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-[var(--brd)]">
          <div className="flex items-center gap-2 text-sm text-[var(--brand-fg)]/70">
            <Clock className="h-4 w-4 text-[var(--brand-fg)]/40" />
            Session timeout
          </div>
          <div className="text-sm text-[var(--brand-fg)]/80 text-right">{sessionTimeout}</div>
          <div className="flex items-center gap-2 text-sm text-[var(--brand-fg)]/70">
            <KeyRound className="h-4 w-4 text-[var(--brand-fg)]/40" />
            Two-factor auth
          </div>
          <div className="text-sm text-[var(--brand-fg)]/40 text-right">Not configured (disabled)</div>
        </div>
        <p className="text-[11px] text-[var(--brand-fg)]/40 mt-3">
          Note: roles (MANAGER, EDITOR) and 2FA are placeholders — only the OWNER role is implemented in this build.
        </p>
      </Card>

      {/* Password management info */}
      <Card className="glass p-5">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[var(--brand-primary)]" /> Admin Password
        </h3>
        <div className="flex items-start gap-3 rounded-lg bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 p-4">
          <Info className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm text-[var(--brand-fg)]/80">
            <p className="font-medium text-[var(--brand-fg)]">Password is managed in the source code</p>
            <p>
              The admin password is set directly in <code className="px-1.5 py-0.5 rounded bg-[var(--brand-bg)]/60 font-mono text-xs">src/lib/admin-auth.ts</code> and is the single source of truth. It is identical in every environment (local, preview, production) with no configuration needed.
            </p>
            <p>
              Environment variables (<code className="px-1.5 py-0.5 rounded bg-[var(--brand-bg)]/60 font-mono text-xs">ADMIN_PASSWORD</code>) and any previously stored database values are <strong>ignored</strong>, so the password here is the one that works everywhere.
            </p>
            <p className="flex items-center gap-1.5 pt-1">
              <Lock className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              To change it: edit the <code className="px-1.5 py-0.5 rounded bg-[var(--brand-bg)]/60 font-mono text-xs">CONFIGURED_ADMIN_PASSWORD</code> constant and redeploy.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
