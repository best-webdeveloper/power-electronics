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
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
import { Plus, Pencil, Copy, Trash2, Loader2, Star, ImageIcon, X, ChevronUp, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { ImagePicker } from '../components/image-picker'
import { SortableList } from '../components/sortable'

type Image = { id: string; url: string; label: string; isMain: boolean; order: number }
type Category = { id: string; name: string; slug: string; order: number }
type Spec = { label: string; value: string }

type Product = {
  id: string
  name: string
  brand: string
  model: string
  categoryId: string | null
  category: Category | null
  featured: boolean
  available: boolean
  description: string
  specs: string
  price: string
  order: number
  images: Image[]
}

const empty = {
  name: '',
  brand: '',
  model: '',
  categoryId: '',
  featured: false,
  available: true,
  description: '',
  specs: [] as Spec[],
  price: '',
  images: [] as Image[],
}

export function ProductsModule() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...empty })
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [pres, cats] = await Promise.all([
        fetch('/api/admin/products').then((r) => r.json()),
        fetch('/api/admin/categories').then((r) => r.json()),
      ])
      setProducts(pres.products || [])
      setCategories(cats.categories || [])
    } catch {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function openNew() {
    setForm({ ...empty })
    setEditingId(null)
    setOpen(true)
  }

  function openEdit(p: Product) {
    let specs: Spec[] = []
    try {
      const parsed = JSON.parse(p.specs)
      if (Array.isArray(parsed)) specs = parsed
    } catch {}
    setForm({
      name: p.name,
      brand: p.brand,
      model: p.model,
      categoryId: p.categoryId || '',
      featured: p.featured,
      available: p.available,
      description: p.description,
      specs,
      price: p.price,
      images: p.images.map((i) => ({ ...i })),
    })
    setEditingId(p.id)
    setOpen(true)
  }

  async function save() {
    if (!form.name) {
      toast.error('Name is required')
      return
    }
    setSaving(true)
    try {
      // Ensure exactly one main image
      const imgs = form.images
      const hasMain = imgs.some((i) => i.isMain)
      if (imgs.length > 0 && !hasMain) imgs[0].isMain = true

      const body = {
        name: form.name,
        brand: form.brand,
        model: form.model,
        categoryId: form.categoryId || null,
        featured: form.featured,
        available: form.available,
        description: form.description,
        specs: JSON.stringify(form.specs),
        price: form.price,
      }

      if (editingId) {
        // Update product fields
        const res = await fetch(`/api/admin/products/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
        if (!res.ok) throw new Error('Update failed')
        // Sync images: simple approach — diff by id, then add/update/delete
        const existing = (await res.json()).product.images as Image[]
        const existingIds = new Set(existing.map((i) => i.id))
        const keepIds = new Set(form.images.filter((i) => i.id).map((i) => i.id))
        // delete removed
        for (const old of existing) {
          if (!keepIds.has(old.id)) {
            await fetch(`/api/admin/products/${editingId}/images/${old.id}`, { method: 'DELETE' })
          }
        }
        // add new + update existing
        for (let idx = 0; idx < imgs.length; idx++) {
          const img = imgs[idx]
          img.order = idx
          if (img.id && existingIds.has(img.id)) {
            await fetch(`/api/admin/products/${editingId}/images/${img.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: img.url, label: img.label, isMain: img.isMain, order: img.order }),
            })
          } else if (img.url) {
            await fetch(`/api/admin/products/${editingId}/images`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: img.url, label: img.label, isMain: img.isMain, order: img.order }),
            })
          }
        }
        toast.success('Product updated')
      } else {
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...body, images: imgs }),
        })
        if (!res.ok) throw new Error('Create failed')
        toast.success('Product created')
      }
      setOpen(false)
      load()
    } catch (e: any) {
      toast.error(e?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function duplicate(p: Product) {
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${p.name} (copy)`,
          brand: p.brand,
          model: p.model,
          categoryId: p.categoryId,
          featured: false,
          available: p.available,
          description: p.description,
          specs: p.specs,
          price: p.price,
          images: p.images.map((i, idx) => ({
            url: i.url,
            label: i.label,
            isMain: i.isMain,
            order: idx,
          })),
        }),
      })
      if (!res.ok) throw new Error('Failed')
      toast.success('Product duplicated')
      load()
    } catch {
      toast.error('Failed to duplicate')
    }
  }

  async function confirmDelete(e?: React.MouseEvent) {
    // Prevent Radix AlertDialogAction from auto-closing the dialog before fetch completes
    e?.preventDefault()
    if (!deleteId) return
    const id = deleteId
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed')
      toast.success('Product deleted')
      setDeleteId(null)
      load()
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openNew} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          <Plus className="h-4 w-4 mr-1" /> Add New Product
        </Button>
      </div>

      <Card className="glass p-0 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading…
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-[var(--brand-fg)]/40">No products yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-[var(--brd)] hover:bg-transparent">
                  <TableHead className="w-16">Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-center">Featured</TableHead>
                  <TableHead className="text-center">Available</TableHead>
                  <TableHead className="text-center">Images</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => {
                  const main = p.images.find((i) => i.isMain) || p.images[0]
                  return (
                    <TableRow key={p.id} className="border-[var(--brd)]">
                      <TableCell>
                        <div className="h-10 w-10 rounded-md overflow-hidden bg-[var(--brand-card)] border border-[var(--brd)]">
                          {main ? (
                            <img src={main.url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <ImageIcon className="h-4 w-4 text-[var(--brand-fg)]/30" />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {p.name}
                        {p.brand && (
                          <span className="ml-2 text-xs text-[var(--brand-fg)]/40">{p.brand}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-[var(--brand-fg)]/70">
                          {p.category?.name || '—'}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        {p.featured ? (
                          <Badge className="bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border-[var(--brand-primary)]/30">
                            <Star className="h-3 w-3 mr-1" /> Yes
                          </Badge>
                        ) : (
                          <span className="text-[var(--brand-fg)]/30">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {p.available ? (
                          <Badge variant="outline" className="border-emerald-500/30 text-emerald-400">
                            In Stock
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-[var(--brd)] text-[var(--brand-fg)]/50">
                            Out
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-center text-sm text-[var(--brand-fg)]/60">
                        {p.images.length}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="icon" variant="ghost" onClick={() => openEdit(p)} title="Edit">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="icon" variant="ghost" onClick={() => duplicate(p)} title="Duplicate">
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(p.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <Dialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto bg-[var(--brand-card)] border-[var(--brd)]">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">
              {editingId ? 'Edit Product' : 'New Product'}
            </DialogTitle>
            <DialogDescription className="text-[var(--brand-fg)]/50">
              Fill in product details, specs, and images.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                placeholder="e.g. Samsung 55&quot; 4K Smart TV"
              />
            </div>
            <div className="space-y-2">
              <Label>Brand</Label>
              <Input
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              />
            </div>
            <div className="space-y-2">
              <Label>Model</Label>
              <Input
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.categoryId || 'none'}
                onValueChange={(v) => setForm({ ...form, categoryId: v === 'none' ? '' : v })}
              >
                <SelectTrigger className="bg-[var(--brand-bg)]/50 border-[var(--brd)]">
                  <SelectValue placeholder="Uncategorized" />
                </SelectTrigger>
                <SelectContent className="bg-[var(--brand-card)] border-[var(--brd)]">
                  <SelectItem value="none">Uncategorized</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Price</Label>
              <Input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                placeholder="e.g. 45,000 ETB"
              />
            </div>
            <div className="flex items-center gap-3 sm:col-span-2 pt-2">
              <div className="flex items-center gap-2">
                <Switch
                  checked={form.featured}
                  onCheckedChange={(v) => setForm({ ...form, featured: v })}
                />
                <Label className="cursor-pointer">Featured</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={form.available}
                  onCheckedChange={(v) => setForm({ ...form, available: v })}
                />
                <Label className="cursor-pointer">Available</Label>
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              />
            </div>
          </div>

          {/* Specifications builder */}
          <div className="space-y-2 border-t border-[var(--brd)] pt-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">Specifications</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setForm({ ...form, specs: [...form.specs, { label: '', value: '' }] })}
                className="border-[var(--brd)] bg-transparent hover:bg-[var(--brand-bg)]/50"
              >
                <Plus className="h-3 w-3 mr-1" /> Add Spec
              </Button>
            </div>
            <div className="space-y-2">
              {form.specs.length === 0 && (
                <p className="text-xs text-[var(--brand-fg)]/40 italic">No specifications yet.</p>
              )}
              {form.specs.map((s, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <Input
                    placeholder="Label (e.g. Display)"
                    value={s.label}
                    onChange={(e) => {
                      const next = [...form.specs]
                      next[idx] = { ...s, label: e.target.value }
                      setForm({ ...form, specs: next })
                    }}
                    className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                  />
                  <Input
                    placeholder="Value (e.g. 55&quot;)"
                    value={s.value}
                    onChange={(e) => {
                      const next = [...form.specs]
                      next[idx] = { ...s, value: e.target.value }
                      setForm({ ...form, specs: next })
                    }}
                    className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                  />
                  <div className="flex flex-col gap-0.5">
                    <Button
                      size="icon"
                      variant="ghost"
                      type="button"
                      className="h-6 w-6"
                      disabled={idx === 0}
                      onClick={() => {
                        const next = [...form.specs]
                        ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
                        setForm({ ...form, specs: next })
                      }}
                    >
                      <ChevronUp className="h-3 w-3" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      type="button"
                      className="h-6 w-6"
                      disabled={idx === form.specs.length - 1}
                      onClick={() => {
                        const next = [...form.specs]
                        ;[next[idx + 1], next[idx]] = [next[idx], next[idx + 1]]
                        setForm({ ...form, specs: next })
                      }}
                    >
                      <ChevronDown className="h-3 w-3" />
                    </Button>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    type="button"
                    className="h-7 w-7 text-destructive"
                    onClick={() => setForm({ ...form, specs: form.specs.filter((_, i) => i !== idx) })}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Images manager */}
          <div className="space-y-2 border-t border-[var(--brd)] pt-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">Product Images</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setForm({
                    ...form,
                    images: [
                      ...form.images,
                      { id: '', url: '', label: '', isMain: form.images.length === 0, order: form.images.length },
                    ],
                  })
                }
                className="border-[var(--brd)] bg-transparent hover:bg-[var(--brand-bg)]/50"
              >
                <Plus className="h-3 w-3 mr-1" /> Add Image
              </Button>
            </div>
            <div className="space-y-2">
              {form.images.length === 0 && (
                <p className="text-xs text-[var(--brand-fg)]/40 italic">No images yet. Drag to reorder.</p>
              )}
              <SortableList
                items={form.images}
                onReorder={(next) => setForm({ ...form, images: next })}
                renderItem={(img, idx) => (
                  <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                    <input
                      type="radio"
                      name="main-image"
                      checked={img.isMain}
                      onChange={() =>
                        setForm({
                          ...form,
                          images: form.images.map((i, ii) => ({ ...i, isMain: ii === idx })),
                        })
                      }
                      className="h-4 w-4 accent-[var(--brand-primary)] shrink-0 mt-1 sm:mt-0"
                      title="Set as main"
                    />
                    <div className="flex-1 space-y-1.5">
                      <ImagePicker
                        value={img.url}
                        onChange={(url) => {
                          const next = [...form.images]
                          next[idx] = { ...img, url }
                          setForm({ ...form, images: next })
                        }}
                        folder={`products/${form.name || 'untitled'}`.toLowerCase()}
                      />
                      <Input
                        placeholder="Label (optional)"
                        value={img.label}
                        onChange={(e) => {
                          const next = [...form.images]
                          next[idx] = { ...img, label: e.target.value }
                          setForm({ ...form, images: next })
                        }}
                        className="bg-[var(--brand-bg)]/50 border-[var(--brd)] h-8 text-sm"
                      />
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      type="button"
                      className="text-destructive shrink-0"
                      onClick={() =>
                        setForm({
                          ...form,
                          images: form.images.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving} className="border-[var(--brd)] bg-transparent">
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              {editingId ? 'Save Changes' : 'Create Product'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !deleting && !o && setDeleteId(null)}>
        <AlertDialogContent className="bg-[var(--brand-card)] border-[var(--brd)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription className="text-[var(--brand-fg)]/60">
              This action cannot be undone. All images and specs will be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="border-[var(--brd)] bg-transparent">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
