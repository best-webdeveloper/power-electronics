'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Plus, Trash2, Loader2, Images as ImagesIcon, X } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { ImagePicker } from '../components/image-picker'
import { SortableList } from '../components/sortable'

type Item = { id: string; url: string; caption: string; order: number }

export function GalleryModule() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [savingOrder, setSavingOrder] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [newUrl, setNewUrl] = useState('')
  const [newCaption, setNewCaption] = useState('')
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/gallery')
      const data = await res.json()
      setItems(data.items || [])
    } catch {
      toast.error('Failed to load gallery')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleReorder(next: Item[]) {
    setItems(next)
    setSavingOrder(true)
    try {
      await fetch('/api/admin/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'gallery', ids: next.map((i) => i.id) }),
      })
      toast.success('Order saved · frontend updates instantly')
    } catch {
      toast.error('Failed to save order')
    } finally {
      setSavingOrder(false)
    }
  }

  async function add() {
    if (!newUrl) return toast.error('Image URL required')
    setAdding(true)
    try {
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: newUrl, caption: newCaption }),
      })
      if (!res.ok) throw new Error()
      toast.success('Added to gallery')
      setNewUrl('')
      setNewCaption('')
      setAddOpen(false)
      load()
    } catch {
      toast.error('Failed to add')
    } finally {
      setAdding(false)
    }
  }

  async function updateCaption(id: string, caption: string) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, caption } : i)))
  }

  async function saveCaption(id: string, caption: string) {
    try {
      await fetch(`/api/admin/gallery/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caption }),
      })
      toast.success('Caption saved')
    } catch {
      toast.error('Failed')
    }
  }

  async function remove(id: string) {
    setDeleting(id)
    try {
      await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' })
      toast.success('Removed')
      load()
    } catch {
      toast.error('Failed')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-[var(--brand-fg)]/50">
          {savingOrder ? 'Saving order…' : 'Drag images to reorder. Frontend updates instantly.'}
        </p>
        <Button onClick={() => setAddOpen(true)} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          <Plus className="h-4 w-4 mr-1" /> Add Image
        </Button>
      </div>

      {loading ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </Card>
      ) : items.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex flex-col items-center gap-2">
          <ImagesIcon className="h-8 w-8 opacity-50" />
          No gallery items yet.
        </Card>
      ) : (
        <Card className="glass p-3">
          <SortableList items={items} onReorder={handleReorder} renderItem={(item) => (
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="h-16 w-24 shrink-0 rounded-md overflow-hidden bg-[var(--brand-bg)]/50 border border-[var(--brd)]">
                <img src={item.url} alt={item.caption} className="h-full w-full object-cover" />
              </div>
              <div className="flex-1">
                <Input
                  value={item.caption}
                  onChange={(e) => updateCaption(item.id, e.target.value)}
                  onBlur={(e) => saveCaption(item.id, e.target.value)}
                  placeholder="Caption (optional)"
                  className="bg-[var(--brand-bg)]/50 border-[var(--brd)] h-8 text-sm"
                />
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="text-destructive shrink-0"
                disabled={deleting === item.id}
                onClick={() => remove(item.id)}
              >
                {deleting === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              </Button>
            </div>
          )} />
        </Card>
      )}

      <Dialog open={addOpen} onOpenChange={(o) => !adding && setAddOpen(o)}>
        <DialogContent className="bg-[var(--brand-card)] border-[var(--brd)]">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">Add Gallery Image</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Image</label>
              <ImagePicker value={newUrl} onChange={setNewUrl} folder="gallery" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Caption</label>
              <Input
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)} disabled={adding} className="border-[var(--brd)] bg-transparent">
              <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
            <Button onClick={add} disabled={adding} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
              {adding ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
