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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Pencil, Trash2, Loader2, Video as VideoIcon } from 'lucide-react'
import { toast } from 'sonner'
import { ImagePicker } from '../components/image-picker'

type Video = {
  id: string
  platform: string
  link: string
  embedUrl: string
  thumbnail: string
  title: string
  description: string
  order: number
  enabled: boolean
}

const empty = {
  platform: 'tiktok',
  link: '',
  embedUrl: '',
  thumbnail: '',
  title: '',
  description: '',
  enabled: true,
}

export function VideosModule() {
  const [items, setItems] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...empty })
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/videos')
      const data = await res.json()
      setItems(data.videos || [])
    } catch {
      toast.error('Failed to load videos')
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
  function openEdit(v: Video) {
    setForm({
      platform: v.platform,
      link: v.link,
      embedUrl: v.embedUrl,
      thumbnail: v.thumbnail,
      title: v.title,
      description: v.description,
      enabled: v.enabled,
    })
    setEditingId(v.id)
    setOpen(true)
  }

  async function save() {
    if (!form.link) return toast.error('Link required')
    setSaving(true)
    try {
      const res = editingId
        ? await fetch(`/api/admin/videos/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
          })
        : await fetch('/api/admin/videos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
          })
      if (!res.ok) throw new Error('Failed')
      toast.success(editingId ? 'Video updated' : 'Video added')
      setOpen(false)
      load()
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this video?')) return
    try {
      await fetch(`/api/admin/videos/${id}`, { method: 'DELETE' })
      toast.success('Video deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openNew} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          <Plus className="h-4 w-4 mr-1" /> Add Video
        </Button>
      </div>

      {loading ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </Card>
      ) : items.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex flex-col items-center gap-2">
          <VideoIcon className="h-8 w-8 opacity-50" />
          No videos yet.
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((v) => (
            <Card key={v.id} className="glass p-3 flex flex-col gap-3">
              <div className="relative aspect-video rounded-lg overflow-hidden bg-[var(--brand-card)] border border-[var(--brd)]">
                {v.thumbnail ? (
                  <img src={v.thumbnail} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <VideoIcon className="h-8 w-8 text-[var(--brand-fg)]/30" />
                  </div>
                )}
                <div className="absolute top-2 left-2 flex gap-1">
                  <Badge className="bg-black/70 text-white border-0 capitalize">
                    {v.platform}
                  </Badge>
                  {!v.enabled && (
                    <Badge className="bg-black/70 text-[var(--brand-fg)]/60 border-0">
                      Hidden
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{v.title || v.link}</div>
                {v.description && (
                  <p className="text-xs text-[var(--brand-fg)]/50 mt-1 line-clamp-2">
                    {v.description}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-1 pt-2 border-t border-[var(--brd)]">
                <Button size="icon" variant="ghost" onClick={() => openEdit(v)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => remove(v.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={(o) => !saving && setOpen(o)}>
        <DialogContent className="max-w-lg bg-[var(--brand-card)] border-[var(--brd)]">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">
              {editingId ? 'Edit Video' : 'Add Video'}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Platform</Label>
                <Select
                  value={form.platform}
                  onValueChange={(v) => setForm({ ...form, platform: v })}
                >
                  <SelectTrigger className="bg-[var(--brand-bg)]/50 border-[var(--brd)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--brand-card)] border-[var(--brd)]">
                    <SelectItem value="tiktok">TikTok</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Enabled</Label>
                <div className="flex items-center h-9">
                  <Switch
                    checked={form.enabled}
                    onCheckedChange={(v) => setForm({ ...form, enabled: v })}
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Link</Label>
              <Input
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                placeholder="https://www.tiktok.com/@user/video/..."
              />
            </div>
            <div className="space-y-2">
              <Label>Embed URL (optional)</Label>
              <Input
                value={form.embedUrl}
                onChange={(e) => setForm({ ...form, embedUrl: e.target.value })}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              />
            </div>
            <div className="space-y-2">
              <Label>Thumbnail</Label>
              <ImagePicker
                value={form.thumbnail}
                onChange={(url) => setForm({ ...form, thumbnail: url })}
                folder="videos"
              />
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving} className="border-[var(--brd)] bg-transparent">
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              {editingId ? 'Save' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
