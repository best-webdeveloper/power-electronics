'use client'

import { useState, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Upload, Loader2, Link as LinkIcon, ImageIcon } from 'lucide-react'
import { toast } from 'sonner'

type Props = {
  value: string
  onChange: (url: string) => void
  onPicked?: (mediaId: string, url: string) => void
  folder?: string
  placeholder?: string
  className?: string
}

export function ImagePicker({
  value,
  onChange,
  onPicked,
  folder = 'default',
  placeholder = 'Image URL or upload',
  className,
}: Props) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', folder)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Upload failed')
      }
      const data = await res.json()
      onChange(data.url)
      onPicked?.(data.id, data.url)
      toast.success('Image uploaded')
    } catch (e: any) {
      toast.error(e?.message || 'Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className={`flex gap-2 ${className || ''}`}>
      <div className="relative flex-1">
        <LinkIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-fg)]/40" />
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="pl-8 pr-2 bg-[var(--brand-card)]/60 border-[var(--brd)]"
        />
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFile}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="shrink-0 border-[var(--brd)] bg-transparent hover:bg-[var(--brand-card)]"
        title="Upload"
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
      </Button>
      {value ? (
        <div className="h-9 w-9 shrink-0 rounded-md overflow-hidden border border-[var(--brd)] bg-[var(--brand-card)]">
          <img src={value} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="h-9 w-9 shrink-0 rounded-md border border-dashed border-[var(--brd)] bg-[var(--brand-card)]/40 flex items-center justify-center">
          <ImageIcon className="h-4 w-4 text-[var(--brand-fg)]/30" />
        </div>
      )}
    </div>
  )
}
