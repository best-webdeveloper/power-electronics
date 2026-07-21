'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Loader2, Star, MessageSquareQuote } from 'lucide-react'
import { toast } from 'sonner'
import { ImagePicker } from '../components/image-picker'

type Testimonial = {
  id: string
  name: string
  role: string
  message: string
  rating: number
  avatar: string
  order: number
  enabled: boolean
}

const empty = { name: '', role: '', message: '', rating: 5, avatar: '', order: 0, enabled: true }

export function TestimonialsModule() {
  const [items, setItems] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/testimonials')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setItems(data)
    } catch {
      toast.error('Failed to load testimonials')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  function openNew() {
    setForm({ ...empty, order: items.length })
    setEditingId(null)
    setOpen(true)
  }

  function openEdit(t: Testimonial) {
    setForm({ name: t.name, role: t.role, message: t.message, rating: t.rating, avatar: t.avatar, order: t.order, enabled: t.enabled })
    setEditingId(t.id)
    setOpen(true)
  }

  async function save() {
    if (!form.name || !form.message) {
      toast.error('Name and message are required')
      return
    }
    setSaving(true)
    try {
      const res = await fetch(editingId ? `/api/admin/testimonials/${editingId}` : '/api/admin/testimonials', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      toast.success(editingId ? 'Testimonial updated' : 'Testimonial added')
      setOpen(false)
      load()
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this testimonial?')) return
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-[var(--brand-fg)]/50">{items.length} testimonial{items.length !== 1 ? 's' : ''}</p>
        <Button onClick={openNew} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          <Plus className="h-4 w-4 mr-1" /> Add Testimonial
        </Button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : items.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40">
          <MessageSquareQuote className="h-10 w-10 mx-auto mb-3 opacity-40" />
          No testimonials yet. Add your first customer story.
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((t) => (
            <Card key={t.id} className="glass p-5">
              <div className="flex items-start gap-3">
                {t.avatar ? (
                  <img src={t.avatar} alt={t.name} className="h-11 w-11 rounded-full object-cover ring-1 ring-white/10 shrink-0" />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-sm font-bold text-[var(--brand-primary-foreground,#0a0a0b)] shrink-0">
                    {t.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[var(--brand-fg)]">{t.name}</span>
                    {!t.enabled && <Badge variant="secondary" className="text-[10px]">Hidden</Badge>}
                  </div>
                  {t.role && <div className="text-xs text-[var(--brand-primary)]">{t.role}</div>}
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < t.rating ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/20'}`} fill="currentColor" />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-[var(--brand-fg)]/65 line-clamp-3">{t.message}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2 justify-end">
                <Button size="sm" variant="outline" onClick={() => openEdit(t)} className="border-[var(--brd)] bg-transparent h-8">
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => remove(t.id)} className="border-[var(--brd)] bg-transparent hover:bg-destructive/10 hover:text-destructive h-8">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <DialogContent className="glass-strong border-[var(--brd)] max-w-lg">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">{editingId ? 'Edit Testimonial' : 'Add Testimonial'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <Label className="text-[var(--brand-fg)]/80">Customer Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5" placeholder="e.g. Hanan Ibrahim" />
            </div>
            <div>
              <Label className="text-[var(--brand-fg)]/80">Role / Business</Label>
              <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5" placeholder="e.g. Cafe Owner, Merkato" />
            </div>
            <div>
              <Label className="text-[var(--brand-fg)]/80">Message *</Label>
              <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5 resize-none" placeholder="What did the customer say?" />
            </div>
            <div>
              <Label className="text-[var(--brand-fg)]/80">Rating</Label>
              <div className="flex gap-1 mt-1.5">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button key={r} type="button" onClick={() => setForm({ ...form, rating: r })}>
                    <Star className={`h-6 w-6 ${r <= form.rating ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/20'}`} fill="currentColor" />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-[var(--brand-fg)]/80">Avatar (optional)</Label>
              <div className="mt-1.5">
                <ImagePicker value={form.avatar} onChange={(url) => setForm({ ...form, avatar: url })} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-[var(--brand-fg)]/80">Visible on site</Label>
              <Switch checked={form.enabled} onCheckedChange={(v) => setForm({ ...form, enabled: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving} className="border-[var(--brd)] bg-transparent">Cancel</Button>
            <Button onClick={save} disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              {editingId ? 'Save Changes' : 'Add Testimonial'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
