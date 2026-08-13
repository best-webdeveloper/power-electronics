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
import { Plus, Pencil, Trash2, Loader2, Tags, Check, Star, ArrowUp, ArrowDown } from 'lucide-react'
import { toast } from 'sonner'

type Combo = {
  id: string
  name: string
  price: string
  items: string[]
  badge: string
  highlight: boolean
}

type ComboForm = {
  name: string
  price: string
  badge: string
  highlight: boolean
  itemsText: string // one item per line in the textarea
}

const emptyForm: ComboForm = {
  name: '',
  price: '',
  badge: '',
  highlight: false,
  itemsText: '',
}

function genId() {
  return `combo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function toForm(c: Combo): ComboForm {
  return {
    name: c.name,
    price: c.price,
    badge: c.badge,
    highlight: c.highlight,
    itemsText: c.items.join('\n'),
  }
}

function fromForm(f: ComboForm): Omit<Combo, 'id'> {
  return {
    name: f.name.trim(),
    price: f.price.trim(),
    badge: f.badge.trim() || 'Deal',
    highlight: f.highlight,
    items: f.itemsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
  }
}

export function CombosModule() {
  const [items, setItems] = useState<Combo[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<ComboForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/settings')
      if (!res.ok) throw new Error()
      const data = await res.json()
      const settings = data.settings || {}
      let parsed: Combo[] = []
      try {
        parsed = JSON.parse(settings['combos.items'] || '[]')
      } catch {
        parsed = []
      }
      // Ensure every combo has an id for stable React keys / editing
      const withIds = parsed.map((c, i) => ({
        id: c.id || genId(),
        name: c.name || `Combo ${i + 1}`,
        price: c.price || '',
        items: Array.isArray(c.items) ? c.items : [],
        badge: c.badge || 'Deal',
        highlight: !!c.highlight,
      }))
      setItems(withIds)
    } catch {
      toast.error('Failed to load combo deals')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function persist(next: Combo[]) {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: 'combos.items',
          value: JSON.stringify(next),
        }),
      })
      if (!res.ok) throw new Error()
      setItems(next)
      return true
    } catch {
      toast.error('Failed to save combo deals')
      return false
    } finally {
      setSaving(false)
    }
  }

  function openNew() {
    setForm(emptyForm)
    setEditingId(null)
    setOpen(true)
  }

  function openEdit(c: Combo) {
    setForm(toForm(c))
    setEditingId(c.id)
    setOpen(true)
  }

  async function save() {
    if (!form.name.trim()) {
      toast.error('Combo name is required')
      return
    }
    if (!form.price.trim()) {
      toast.error('Price is required')
      return
    }
    const data = fromForm(form)
    let next: Combo[]
    if (editingId) {
      next = items.map((c) => (c.id === editingId ? { ...c, ...data } : c))
    } else {
      next = [...items, { id: genId(), ...data }]
    }
    const ok = await persist(next)
    if (ok) {
      toast.success(editingId ? 'Combo deal updated' : 'Combo deal added')
      setOpen(false)
    }
  }

  async function confirmDelete() {
    if (!deleteId) return
    const next = items.filter((c) => c.id !== deleteId)
    const ok = await persist(next)
    if (ok) {
      toast.success('Combo deal deleted')
    }
    setDeleteId(null)
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    await persist(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-[var(--brand-fg)]/50">
          {items.length} combo deal{items.length !== 1 ? 's' : ''}
        </p>
        <Button
          onClick={openNew}
          className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]"
        >
          <Plus className="h-4 w-4 mr-1" /> Add Combo Deal
        </Button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </div>
      ) : items.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40">
          <Tags className="h-10 w-10 mx-auto mb-3 opacity-40" />
          No combo deals yet. Click <strong className="text-[var(--brand-fg)]/70">Add Combo Deal</strong> to create your first bundle package.
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {items.map((c, i) => (
            <Card key={c.id} className="glass p-5 flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <div className="flex flex-col gap-0.5 pt-0.5">
                    <button
                      onClick={() => move(i, -1)}
                      disabled={i === 0 || saving}
                      className="text-[var(--brand-fg)]/40 hover:text-[var(--brand-primary)] disabled:opacity-20 disabled:cursor-not-allowed transition"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => move(i, 1)}
                      disabled={i === items.length - 1 || saving}
                      className="text-[var(--brand-fg)]/40 hover:text-[var(--brand-primary)] disabled:opacity-20 disabled:cursor-not-allowed transition"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[var(--brand-fg)] truncate">{c.name}</span>
                      {c.highlight && (
                        <Badge className="bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border-[var(--brand-primary)]/30 text-[10px]">
                          <Star className="h-3 w-3 mr-1" fill="currentColor" /> Featured
                        </Badge>
                      )}
                    </div>
                    <div className="text-lg font-bold brand-grad-text mt-0.5">{c.price}</div>
                    {c.badge && (
                      <span className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-fg)]/50">
                        Badge: {c.badge}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {c.items.length > 0 && (
                <div className="mt-3 space-y-1.5 flex-1">
                  {c.items.slice(0, 5).map((item, j) => (
                    <div key={j} className="flex items-start gap-2 text-xs text-[var(--brand-fg)]/70">
                      <Check className="h-3.5 w-3.5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                  {c.items.length > 5 && (
                    <div className="text-[11px] text-[var(--brand-fg)]/40 pl-5">
                      +{c.items.length - 5} more…
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 flex gap-2 justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(c)}
                  className="border-[var(--brd)] bg-transparent h-8"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDeleteId(c.id)}
                  className="border-[var(--brd)] bg-transparent hover:bg-destructive/10 hover:text-destructive h-8"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <DialogContent className="glass-strong border-[var(--brd)] max-w-lg">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">
              {editingId ? 'Edit Combo Deal' : 'Add Combo Deal'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <Label className="text-[var(--brand-fg)]/80">Combo Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5"
                placeholder="e.g. Home Starter Bundle"
                autoFocus
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-[var(--brand-fg)]/80">Price *</Label>
                <Input
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5"
                  placeholder="e.g. 45,000 ETB"
                />
              </div>
              <div>
                <Label className="text-[var(--brand-fg)]/80">Badge Label</Label>
                <Input
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5"
                  placeholder="e.g. Best Value"
                />
              </div>
            </div>
            <div>
              <Label className="text-[var(--brand-fg)]/80">Items Included (one per line)</Label>
              <Textarea
                value={form.itemsText}
                onChange={(e) => setForm({ ...form, itemsText: e.target.value })}
                rows={6}
                className="bg-[var(--brand-card)]/60 border-[var(--brd)] mt-1.5 resize-none font-mono text-sm"
                placeholder={'Samsung 55" Smart TV\nLG 1.5 Ton AC\nFree Installation\n1-Year Warranty'}
              />
              <p className="text-[11px] text-[var(--brand-fg)]/40 mt-1">
                Each line becomes a checkmarked item in the combo card.
              </p>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--brd)] bg-[var(--brand-card)]/40 px-4 py-3">
              <div>
                <Label className="text-[var(--brand-fg)]/80">Featured / Highlighted</Label>
                <p className="text-[11px] text-[var(--brand-fg)]/50 mt-0.5">
                  Makes this combo stand out with a gold ring on the site.
                </p>
              </div>
              <Switch
                checked={form.highlight}
                onCheckedChange={(v) => setForm({ ...form, highlight: v })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={saving}
              className="border-[var(--brd)] bg-transparent"
            >
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={saving}
              className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              {editingId ? 'Save Changes' : 'Add Combo Deal'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !saving && !o && setDeleteId(null)}>
        <AlertDialogContent className="glass-strong border-[var(--brd)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this combo deal?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the combo deal from your site. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--brd)] bg-transparent" disabled={saving}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={saving}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
