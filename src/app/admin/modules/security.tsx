'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Loader2, Save, ShieldCheck, Clock, KeyRound, Crown } from 'lucide-react'
import { toast } from 'sonner'

export function SecurityModule() {
  const [oldPw, setOldPw] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [saving, setSaving] = useState(false)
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

  async function changePassword(e: React.FormEvent) {
    e.preventDefault()
    if (!oldPw || !newPw) return toast.error('All fields required')
    if (newPw !== confirmPw) return toast.error('New passwords do not match')
    if (newPw.length < 4) return toast.error('Password too short (min 4 characters)')
    setSaving(true)
    try {
      const res = await fetch('/api/admin/security/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword: oldPw, newPassword: newPw }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Failed')
      }
      toast.success('Password updated')
      setOldPw('')
      setNewPw('')
      setConfirmPw('')
    } catch (e: any) {
      toast.error(e?.message || 'Failed to change password')
    } finally {
      setSaving(false)
    }
  }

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

      {/* Change password */}
      <Card className="glass p-5">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[var(--brand-primary)]" /> Change Admin Password
        </h3>
        <form onSubmit={changePassword} className="space-y-3 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="old">Current Password</Label>
            <Input
              id="old"
              type="password"
              value={oldPw}
              onChange={(e) => setOldPw(e.target.value)}
              className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              autoComplete="current-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new">New Password</Label>
            <Input
              id="new"
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirm New Password</Label>
            <Input
              id="confirm"
              type="password"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              autoComplete="new-password"
            />
          </div>
          <Button type="submit" disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  )
}
