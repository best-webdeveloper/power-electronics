'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, Loader2, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'

export function AdminLogin() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!password) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        // Right password — clear feedback
        setSuccess(true)
        setError(null)
        toast.success('Welcome back — login successful')
        router.refresh()
        router.replace('/admin')
      } else {
        // Wrong password — clear inline error + toast
        const data = await res.json().catch(() => ({ error: 'Invalid' }))
        const msg = data.error || 'Wrong password'
        setError(msg)
        toast.error('Wrong password — access denied')
        setPassword('')
      }
    } catch {
      setError('Network error — please try again')
      toast.error('Network error — please try again')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-grid p-4 overflow-hidden">
      <div className="absolute inset-0 bg-noise opacity-[0.04] pointer-events-none" />
      <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-[var(--brand-primary)]/20 blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[var(--brand-accent)]/10 blur-[120px] pointer-events-none" />

      <Card className="glass-strong w-full max-w-md relative z-10 border-[var(--brd)]">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[var(--brand-primary)]/15 border border-[var(--brand-primary)]/30 flex items-center justify-center brand-glow">
            <ShieldCheck className="h-7 w-7 text-[var(--brand-primary)]" />
          </div>
          <CardTitle className="brand-grad-text text-2xl tracking-tight">
            POWER ELECTRONICS
          </CardTitle>
          <CardDescription className="text-[var(--brand-fg)]/60">
            Content Management System · Admin Access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pw" className="text-[var(--brand-fg)]/80">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-fg)]/40" />
                <Input
                  id="pw"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError(null)
                  }}
                  placeholder="Enter admin password"
                  className={`pl-9 bg-[var(--brand-card)]/60 border-[var(--brd)] ${error ? 'border-destructive/60 focus-visible:ring-destructive/30' : ''}`}
                  autoFocus
                  autoComplete="current-password"
                  aria-invalid={!!error}
                />
              </div>
              {/* Inline error message — wrong password */}
              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span className="font-medium">{error}</span>
                </div>
              )}
              {/* Inline success message — right password */}
              {success && (
                <div className="flex items-center gap-2 text-sm text-emerald-500 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="font-medium">Correct password — loading admin…</span>
                </div>
              )}
            </div>
            <Button
              type="submit"
              disabled={loading || !password}
              className="w-full bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)] font-medium"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </Button>
            <p className="text-xs text-center text-[var(--brand-fg)]/40">
              Authorized personnel only · protected access
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
