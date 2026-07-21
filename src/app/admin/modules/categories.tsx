'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Plus, Pencil, Trash2, Loader2, FolderTree } from 'lucide-react'
import { toast } from 'sonner'

type Category = { id: string; name: string; slug: string; order: number; _count?: { products: number } }

export function CategoriesModule() {
  const [items, setItems] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/categories')
      const data = await res.json()
      setItems(data.categories || [])
    } catch {
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function openNew() {
    setName('')
    setSlug('')
    setEditingId(null)
    setOpen(true)
  }
  function openEdit(c: Category) {
    setName(c.name)
    setSlug(c.slug)
    setEditingId(c.id)
    setOpen(true)
  }

  async function save() {
    if (!name) return toast.error('Name required')
    setSaving(true)
    try {
      const body = { name, slug: slug || undefined }
      const res = editingId
        ? await fetch(`/api/admin/categories/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          })
        : await fetch('/api/admin/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Failed')
      }
      toast.success(editingId ? 'Category updated' : 'Category created')
      setOpen(false)
      load()
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete(id: string) {
    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Category deleted (products uncategorized)')
      load()
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openNew} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          <Plus className="h-4 w-4 mr-1" /> Add Category
        </Button>
      </div>
      <Card className="glass p-0 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-[var(--brand-fg)]/40 flex flex-col items-center gap-2">
            <FolderTree className="h-8 w-8 opacity-50" />
            No categories yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-[var(--brd)] hover:bg-transparent">
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead className="text-center">Products</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((c) => (
                  <TableRow key={c.id} className="border-[var(--brd)]">
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-sm text-[var(--brand-fg)]/50">
                      <code>{c.slug}</code>
                    </TableCell>
                    <TableCell className="text-center text-sm text-[var(--brand-fg)]/60">
                      {c._count?.products ?? 0}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button size="icon" variant="ghost" onClick={() => openEdit(c)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive"
                          disabled={deleting === c.id}
                          onClick={() => confirmDelete(c.id)}
                        >
                          {deleting === c.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <Dialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <DialogContent className="bg-[var(--brand-card)] border-[var(--brd)]">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">
              {editingId ? 'Edit Category' : 'New Category'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                placeholder="e.g. Televisions"
              />
            </div>
            <div className="space-y-2">
              <Label>Slug (optional, auto from name)</Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                placeholder="auto-generated"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving} className="border-[var(--brd)] bg-transparent">
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              {editingId ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
