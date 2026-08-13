'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Loader2,
  ShieldCheck,
  Clock,
  KeyRound,
  Crown,
  Lock,
  Info,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { toast } from 'sonner'

export function SecurityModule() {
  const [loading, setLoading] = useState(true)
  const [sessionTimeout, setSessionTimeout] = useState('8 hours')

  // Password change form state
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [saving, setSaving] = useState(false)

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
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill in all password fields')
      return
    }
    if (newPassword.length < 4) {
      toast.error('New password must be at least 4 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match')
      return
    }
    if (newPassword === oldPassword) {
      toast.error('New password must be different from the current password')
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/security/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data.error || 'Failed to change password')
        return
      }
      toast.success('Admin password updated successfully')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setShowOld(false)
      setShowNew(false)
      setShowConfirm(false)
    } catch {
      toast.error('Network error — please try again')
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
        <h3 className="text-sm font-semibold mb-1 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[var(--brand-primary)]" /> Change Admin Password
        </h3>
        <p className="text-xs text-[var(--brand-fg)]/50 mb-4">
          Update the password used to sign in to the admin panel. The new password is saved securely and becomes active immediately.
        </p>

        <form onSubmit={changePassword} className="space-y-4">
          {/* Current password */}
          <div className="space-y-2">
            <Label htmlFor="oldPassword" className="text-[var(--brand-fg)]/80">
              Current password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-fg)]/40" />
              <Input
                id="oldPassword"
                type={showOld ? 'text' : 'password'}
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Enter current password"
                autoComplete="current-password"
                className="pl-9 pr-10 bg-[var(--brand-card)]/60 border-[var(--brd)]"
                disabled={saving}
              />
              <button
                type="button"
                onClick={() => setShowOld((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--brand-fg)]/40 hover:text-[var(--brand-fg)]/80 p-1"
                tabIndex={-1}
                aria-label={showOld ? 'Hide password' : 'Show password'}
              >
                {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* New password */}
          <div className="space-y-2">
            <Label htmlFor="newPassword" className="text-[var(--brand-fg)]/80">
              New password
            </Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-fg)]/40" />
              <Input
                id="newPassword"
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 4 chars)"
                autoComplete="new-password"
                className="pl-9 pr-10 bg-[var(--brand-card)]/60 border-[var(--brd)]"
                disabled={saving}
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--brand-fg)]/40 hover:text-[var(--brand-fg)]/80 p-1"
                tabIndex={-1}
                aria-label={showNew ? 'Hide password' : 'Show password'}
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {newPassword && newPassword.length < 4 && (
              <p className="text-xs text-destructive flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" /> Password must be at least 4 characters
              </p>
            )}
            {newPassword && newPassword.length >= 4 && (
              <p className="text-xs text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Looks good
              </p>
            )}
          </div>

          {/* Confirm new password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-[var(--brand-fg)]/80">
              Confirm new password
            </Label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-fg)]/40" />
              <Input
                id="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                className="pl-9 pr-10 bg-[var(--brand-card)]/60 border-[var(--brd)]"
                disabled={saving}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--brand-fg)]/40 hover:text-[var(--brand-fg)]/80 p-1"
                tabIndex={-1}
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {confirmPassword && confirmPassword !== newPassword && (
              <p className="text-xs text-destructive flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" /> Passwords do not match
              </p>
            )}
            {confirmPassword && confirmPassword === newPassword && (
              <p className="text-xs text-emerald-500 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Passwords match
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              disabled={saving || !oldPassword || !newPassword || !confirmPassword || newPassword !== confirmPassword || newPassword.length < 4}
              className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)] font-medium"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1" /> Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-1" /> Update Password
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setOldPassword('')
                setNewPassword('')
                setConfirmPassword('')
                setShowOld(false)
                setShowNew(false)
                setShowConfirm(false)
              }}
              disabled={saving}
              className="border-[var(--brd)] bg-transparent hover:bg-[var(--brand-card)]"
            >
              Reset
            </Button>
          </div>
        </form>
      </Card>

      {/* Info banner */}
      <Card className="glass p-5">
        <div className="flex items-start gap-3 rounded-lg bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 p-4">
          <Info className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm text-[var(--brand-fg)]/80">
            <p className="font-medium text-[var(--brand-fg)]">How the password works</p>
            <p>
              The default password is set in <code className="px-1.5 py-0.5 rounded bg-[var(--brand-bg)]/60 font-mono text-xs">src/lib/admin-auth.ts</code> and is used until you change it here. Once you change it from this panel, the new password is saved to the database and becomes the active password in every environment.
            </p>
            <p className="flex items-center gap-1.5 pt-1">
              <Lock className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
              Environment variables (<code className="px-1.5 py-0.5 rounded bg-[var(--brand-bg)]/60 font-mono text-xs">ADMIN_PASSWORD</code>) are intentionally ignored so the password set here is the one that works everywhere.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
