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
import { Plus, Pencil, Trash2, Loader2, HelpCircle, ChevronUp, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'

type Faq = {
  id: string
  question: string
  answer: string
  category: string
  order: number
  enabled: boolean
}

const empty = { question: '', answer: '', category: 'General', order: 0, enabled: true }

export function FaqsModule() {
  const [items, setItems] = useState<Faq[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/faqs')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setItems(data)
    } catch {
      toast.error('Failed to load FAQs')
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

  function openEdit(f: Faq) {
    setForm({ question: f.question, answer: f.answer, category: f.category, order: f.order, enabled: f.enabled })
    setEditingId(f.id)
    setOpen(true)
  }

  async function save() {
    if (!form.question || !form.answer) {
      toast.error('Question and answer are required')
      return
    }
    setSaving(true)
    try {
      const res = await fetch(editingId ? `/api/admin/faqs/${editingId}` : '/api/admin/faqs', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      toast.success(editingId ? 'FAQ updated' : 'FAQ added')
      setOpen(false)
      load()
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this FAQ?')) return
    try {
      const res = await fetch(`/api/admin/faqs/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  async function move(id: string, dir: -1 | 1) {
    const idx = items.findIndex((f) => f.id === id)
    if (idx < 0) return
    const swapIdx = idx + dir
    if (swapIdx < 0 || swapIdx >= items.length) return
    const a = items[idx]
    const b = items[swapIdx]
    // swap orders
    await Promise.all([
      fetch(`/api/admin/faqs/${a.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: b.order }) }),
      fetch(`/api/admin/faqs/${b.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ order: a.order }) }),
    ])
    load()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-[var(--brand-fg)]/50">{items.length} FAQ{items.length !== 1 ? 's' : ''}</p>
        <Button onClick={openNew} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          <Plus className="h-4 w-4 mr-1" /> Add FAQ
        </Button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : items.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40">
          <HelpCircle className="h-10 w-10 mx-auto mb-3 opacity-40" />
          No FAQs yet. Add common questions and answers.
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((f, i) => (
            <Card key={f.id} className="glass p-4">
              <div className="flex items-start gap-3">
                <div className="flex flex-col gap-0.5">
                  <Button size="sm" variant="ghost" onClick={() => move(f.id, -1)} disabled={i === 0} className="h-6 w-6 p-0">
                    <ChevronUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => move(f.id, 1)} disabled={i === items.length - 1} className="h-6 w-6 p-0">
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-[var(--brand-fg)] text-sm">{f.question}</span>
                    <Badge variant="secondary" className="text-[10px]">{f.category}</Badge>
                    {!f.enabled && <Badge variant="destructive" className="text-[10px]">Hidden</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-[var(--brand-fg)]/60 line-clamp-2">{f.answer}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => openEdit(f)} className="border-[var(--brd)] bg-transparent h-8 w-8 p-0">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => remove(f.id)} className="border-[var(--brd)] bg-transparent hover:bg-destructive/10 hover:text-destructive h-8 w-8 p-0">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <DialogContent className="glass-strong border-[var(--brd)] max-w-lg">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">{editingId ? 'Edit FAQ' : 'Add FAQ'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <Label className="text-[var(--brand-fg)]/80">Question *</Label>
              <Input value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5" placeholder="e.g. What warranty do you offer?" />
            </div>
            <div>
              <Label className="text-[var(--brand-fg)]/80">Answer *</Label>
              <Textarea value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} rows={5} className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5 resize-none" placeholder="Detailed answer..." />
            </div>
            <div>
              <Label className="text-[var(--brand-fg)]/80">Category</Label>
              <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5" placeholder="e.g. General, Products, Buying Guide" />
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
              {editingId ? 'Save Changes' : 'Add FAQ'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
