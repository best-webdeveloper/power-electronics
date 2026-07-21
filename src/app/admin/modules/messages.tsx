'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Trash2, Mail, Phone, Package, Clock, Inbox, Users, Copy } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

type Msg = {
  name: string
  phone: string
  message?: string
  product?: string
  at: string
}

type Sub = {
  email: string
  at: string
}

function fmtDate(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  } catch {
    return iso
  }
}

export function MessagesModule() {
  const [items, setItems] = useState<Msg[]>([])
  const [subs, setSubs] = useState<Sub[]>([])
  const [loading, setLoading] = useState(true)
  const [clearOpen, setClearOpen] = useState(false)
  const [clearing, setClearing] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/contact-log')
      const data = await res.json()
      setItems(data.messages || [])
      setSubs(data.subscribers || [])
    } catch {
      toast.error('Failed to load messages')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function clearAll(e?: React.MouseEvent) {
    e?.preventDefault()
    setClearing(true)
    try {
      const res = await fetch('/api/admin/contact-log', { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed')
      toast.success('All messages cleared')
      setItems([])
      setClearOpen(false)
    } catch {
      toast.error('Failed')
    } finally {
      setClearing(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Newsletter subscribers */}
      {subs.length > 0 && (
        <Card className="glass p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-[var(--brand-primary)]/15 flex items-center justify-center">
                <Users className="h-4 w-4 text-[var(--brand-primary)]" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[var(--brand-fg)]">Newsletter Subscribers</div>
                <div className="text-xs text-[var(--brand-fg)]/50">{subs.length} subscriber{subs.length !== 1 ? 's' : ''}</div>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const emails = subs.map((s) => s.email).join('\n')
                navigator.clipboard.writeText(emails)
                toast.success('Emails copied to clipboard')
              }}
              className="border-[var(--brd)] bg-transparent h-8"
            >
              <Copy className="h-3.5 w-3.5 mr-1" /> Copy all
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {subs.map((s, i) => (
              <span key={i} className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[11px] text-[var(--brand-fg)]/70">
                <Mail className="h-2.5 w-2.5 text-[var(--brand-primary)]" />
                {s.email}
              </span>
            ))}
          </div>
        </Card>
      )}

      <div className="flex justify-between items-center">
        <p className="text-sm text-[var(--brand-fg)]/50">
          {items.length} message{items.length !== 1 ? 's' : ''}
        </p>
        {items.length > 0 && (
          <Button variant="outline" onClick={() => setClearOpen(true)} className="border-[var(--brd)] bg-transparent hover:bg-destructive/10 hover:text-destructive">
            <Trash2 className="h-4 w-4 mr-1" /> Clear All
          </Button>
        )}
      </div>

      {loading ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </Card>
      ) : items.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex flex-col items-center gap-2">
          <Inbox className="h-8 w-8 opacity-50" />
          No messages yet.
        </Card>
      ) : (
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          {items.map((m, i) => (
            <Card key={i} className="glass p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-[var(--brand-primary)]/15 border border-[var(--brand-primary)]/30 flex items-center justify-center">
                    <Mail className="h-4 w-4 text-[var(--brand-primary)]" />
                  </div>
                  <span className="font-semibold">{m.name}</span>
                </div>
                <Badge variant="outline" className="border-[var(--brd)] text-[var(--brand-fg)]/50">
                  <Clock className="h-3 w-3 mr-1" />
                  {fmtDate(m.at)}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <span className="flex items-center gap-1.5 text-[var(--brand-fg)]/80">
                  <Phone className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                  <a href={`tel:${m.phone}`} className="hover:text-[var(--brand-primary)]">{m.phone}</a>
                </span>
                {m.product && (
                  <span className="flex items-center gap-1.5 text-[var(--brand-fg)]/60">
                    <Package className="h-3.5 w-3.5" />
                    {m.product}
                  </span>
                )}
              </div>
              {m.message && (
                <p className="text-sm text-[var(--brand-fg)]/80 whitespace-pre-wrap pt-1 border-t border-[var(--brd)] mt-2">
                  {m.message}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={clearOpen} onOpenChange={(o) => !clearing && setClearOpen(o)}>
        <AlertDialogContent className="bg-[var(--brand-card)] border-[var(--brd)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all messages?</AlertDialogTitle>
            <AlertDialogDescription className="text-[var(--brand-fg)]/60">
              This permanently removes every stored contact submission. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={clearing} className="border-[var(--brd)] bg-transparent">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={clearAll}
              disabled={clearing}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {clearing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Clear All'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
