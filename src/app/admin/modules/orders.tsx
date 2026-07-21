'use client'

import { useEffect, useState, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { SortableList } from '../components/sortable'

type T = { id: string; name?: string; title?: string; caption?: string; label?: string; key?: string }

export function OrdersModule() {
  const [products, setProducts] = useState<T[]>([])
  const [videos, setVideos] = useState<T[]>([])
  const [gallery, setGallery] = useState<T[]>([])
  const [sections, setSections] = useState<T[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [p, v, g, s] = await Promise.all([
        fetch('/api/admin/products').then((r) => r.json()),
        fetch('/api/admin/videos').then((r) => r.json()),
        fetch('/api/admin/gallery').then((r) => r.json()),
        fetch('/api/admin/sections').then((r) => r.json()),
      ])
      setProducts((p.products || []).map((x: any) => ({ id: x.id, name: x.name })))
      setVideos((v.videos || []).map((x: any) => ({ id: x.id, title: x.title || x.link })))
      setGallery((g.items || []).map((x: any) => ({ id: x.id, caption: x.caption || x.url })))
      setSections((s.sections || []).map((x: any) => ({ id: x.id, label: x.label, key: x.key })))
    } catch {
      toast.error('Failed to load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function reorder(type: string, next: T[], setter: (v: T[]) => void) {
    setter(next)
    try {
      await fetch('/api/admin/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, ids: next.map((i) => i.id) }),
      })
      toast.success('Order saved · frontend updates instantly')
    } catch {
      toast.error('Failed to save order')
    }
  }

  function name(t: T) {
    return t.name || t.title || t.caption || t.label || t.key || 'Untitled'
  }

  if (loading) {
    return (
      <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="glass p-3 text-xs text-[var(--brand-fg)]/60 border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/5">
        Drag items to reorder. The public site updates instantly.
      </Card>
      <Tabs defaultValue="products">
        <TabsList className="bg-[var(--brand-card)]/60 border border-[var(--brd)]">
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="videos">Videos</TabsTrigger>
          <TabsTrigger value="gallery">Gallery</TabsTrigger>
          <TabsTrigger value="sections">Sections</TabsTrigger>
        </TabsList>
        <TabsContent value="products" className="mt-4">
          <SortableList
            items={products}
            onReorder={(n) => reorder('product', n, setProducts)}
            renderItem={(t, idx) => (
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--brand-fg)]/40 w-6">#{idx + 1}</span>
                <span className="text-sm font-medium truncate">{name(t)}</span>
              </div>
            )}
          />
        </TabsContent>
        <TabsContent value="videos" className="mt-4">
          <SortableList
            items={videos}
            onReorder={(n) => reorder('video', n, setVideos)}
            renderItem={(t, idx) => (
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--brand-fg)]/40 w-6">#{idx + 1}</span>
                <span className="text-sm font-medium truncate">{name(t)}</span>
              </div>
            )}
          />
        </TabsContent>
        <TabsContent value="gallery" className="mt-4">
          <SortableList
            items={gallery}
            onReorder={(n) => reorder('gallery', n, setGallery)}
            renderItem={(t, idx) => (
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--brand-fg)]/40 w-6">#{idx + 1}</span>
                <span className="text-sm truncate">{name(t)}</span>
              </div>
            )}
          />
        </TabsContent>
        <TabsContent value="sections" className="mt-4">
          <SortableList
            items={sections}
            onReorder={(n) => reorder('section', n, setSections)}
            renderItem={(t, idx) => (
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--brand-fg)]/40 w-6">#{idx + 1}</span>
                <span className="text-sm font-medium truncate">{t.label || t.key}</span>
              </div>
            )}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
