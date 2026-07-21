'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Plus, Trash2, Loader2, Copy, Upload, Pencil, Image as ImageIcon } from 'lucide-react'
import { toast } from 'sonner'

type Media = {
  id: string
  url: string
  name: string
  folder: string
  type: string
  createdAt: string
}

export function MediaModule() {
  const [items, setItems] = useState<Media[]>([])
  const [folders, setFolders] = useState<string[]>(['default'])
  const [folder, setFolder] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [addUrl, setAddUrl] = useState('')
  const [addName, setAddName] = useState('')
  const [addFolder, setAddFolder] = useState('default')
  const [adding, setAdding] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/media')
      const data = await res.json()
      setItems(data.items || [])
      setFolders(data.folders?.length ? data.folders : ['default'])
    } catch {
      toast.error('Failed to load media')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function upload(file: File) {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', folder === 'all' ? 'default' : folder)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      if (!res.ok) throw new Error()
      toast.success('Uploaded')
      load()
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function addByURL() {
    if (!addUrl || !addName) return toast.error('URL and name required')
    setAdding(true)
    try {
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: addUrl, name: addName, folder: addFolder, type: 'image' }),
      })
      if (!res.ok) throw new Error()
      toast.success('Media added')
      setAddUrl('')
      setAddName('')
      setAddOpen(false)
      load()
    } catch {
      toast.error('Failed')
    } finally {
      setAdding(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this media item?')) return
    try {
      await fetch(`/api/admin/media/${id}`, { method: 'DELETE' })
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Failed')
    }
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('URL copied')
    } catch {
      toast.error('Clipboard unavailable')
    }
  }

  async function moveFolder(item: Media, newFolder: string) {
    try {
      await fetch(`/api/admin/media/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ folder: newFolder }),
      })
      toast.success('Moved')
      load()
    } catch {
      toast.error('Failed')
    }
  }

  async function rename(item: Media, name: string) {
    try {
      await fetch(`/api/admin/media/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      toast.success('Renamed')
      load()
    } catch {
      toast.error('Failed')
    }
  }

  const filtered = items.filter((i) => {
    const folderOk = folder === 'all' || i.folder === folder
    const searchOk = !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.url.toLowerCase().includes(search.toLowerCase())
    return folderOk && searchOk
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-end justify-between">
        <div className="flex flex-wrap gap-2 items-end">
          <div className="space-y-1">
            <label className="text-xs text-[var(--brand-fg)]/50">Folder</label>
            <Select value={folder} onValueChange={setFolder}>
              <SelectTrigger className="w-44 bg-[var(--brand-card)]/60 border-[var(--brd)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[var(--brand-card)] border-[var(--brd)]">
                <SelectItem value="all">All folders</SelectItem>
                {folders.map((f) => (
                  <SelectItem key={f} value={f}>{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--brand-fg)]/50">Search</label>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="w-56 bg-[var(--brand-card)]/60 border-[var(--brd)]"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => {
            const files = Array.from(e.target.files || [])
            for (const f of files) upload(f)
            if (fileRef.current) fileRef.current.value = ''
          }} />
          <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading} className="border-[var(--brd)] bg-transparent hover:bg-[var(--brand-card)]">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Upload className="h-4 w-4 mr-1" />}
            Upload
          </Button>
          <Button onClick={() => setAddOpen(true)} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
            <Plus className="h-4 w-4 mr-1" /> Add by URL
          </Button>
        </div>
      </div>

      {loading ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex flex-col items-center gap-2">
          <ImageIcon className="h-8 w-8 opacity-50" />
          No media items.
        </Card>
      ) : (
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((m) => (
            <Card key={m.id} className="glass p-2 flex flex-col gap-2 group">
              <div className="aspect-square rounded-md overflow-hidden bg-[var(--brand-bg)]/50 border border-[var(--brd)] relative">
                <img src={m.url} alt={m.name} className="h-full w-full object-cover" />
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="secondary" className="h-7 w-7 bg-black/70 hover:bg-black/80 text-white" onClick={() => copy(m.url)}>
                    <Copy className="h-3 w-3" />
                  </Button>
                  <Button size="icon" variant="secondary" className="h-7 w-7 bg-black/70 hover:bg-destructive text-white" onClick={() => remove(m.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <Input
                defaultValue={m.name}
                onBlur={(e) => e.target.value !== m.name && rename(m, e.target.value)}
                className="bg-[var(--brand-bg)]/50 border-[var(--brd)] h-7 text-xs"
              />
              <div className="flex gap-1">
                <Input
                  defaultValue={m.folder}
                  onBlur={(e) => e.target.value !== m.folder && moveFolder(m, e.target.value)}
                  className="bg-[var(--brand-bg)]/50 border-[var(--brd)] h-7 text-xs flex-1"
                  placeholder="folder"
                />
              </div>
              <code className="text-[10px] text-[var(--brand-fg)]/40 truncate">{m.url}</code>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={(o) => !adding && setAddOpen(o)}>
        <DialogContent className="bg-[var(--brand-card)] border-[var(--brd)]">
          <DialogHeader>
            <DialogTitle className="brand-grad-text">Add Media by URL</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>URL</Label>
              <Input value={addUrl} onChange={(e) => setAddUrl(e.target.value)} className="bg-[var(--brand-bg)]/50 border-[var(--brd)]" />
            </div>
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={addName} onChange={(e) => setAddName(e.target.value)} className="bg-[var(--brand-bg)]/50 border-[var(--brd)]" />
            </div>
            <div className="space-y-2">
              <Label>Folder</Label>
              <Input value={addFolder} onChange={(e) => setAddFolder(e.target.value)} className="bg-[var(--brand-bg)]/50 border-[var(--brd)]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddOpen(false)} disabled={adding} className="border-[var(--brd)] bg-transparent">
              Cancel
            </Button>
            <Button onClick={addByURL} disabled={adding} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
              {adding ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Plus className="h-4 w-4 mr-1" />}
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
