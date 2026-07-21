'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { ImagePicker } from './image-picker'

export type Field =
  | { key: string; label: string; type: 'text' | 'textarea' | 'number'; placeholder?: string; help?: string; textareaRows?: number }
  | { key: string; label: string; type: 'switch' }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[] }
  | { key: string; label: string; type: 'image'; help?: string; folder?: string }

export function SettingsForm({
  title,
  fields,
  columns = 1,
}: {
  title?: string
  fields: Field[]
  columns?: 1 | 2
}) {
  const [vals, setVals] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        const s = d.settings || {}
        const next: Record<string, string> = {}
        for (const f of fields) {
          next[f.key] = s[f.key] ?? ''
        }
        setVals(next)
      })
      .finally(() => setLoading(false))
  }, [])

  async function save() {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: vals }),
      })
      if (!res.ok) throw new Error()
      toast.success(`${title || 'Settings'} saved`)
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </Card>
    )
  }

  return (
    <Card className="glass p-5 space-y-4">
      {title && <h3 className="text-sm font-semibold text-[var(--brand-fg)]/80">{title}</h3>}
      <div className={`grid gap-4 ${columns === 2 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
        {fields.map((f) => (
          <div key={f.key} className="space-y-2">
            {f.type === 'switch' ? (
              <div className="flex items-center justify-between pt-1">
                <Label htmlFor={f.key} className="cursor-pointer">{f.label}</Label>
                <Switch
                  id={f.key}
                  checked={vals[f.key] === 'true'}
                  onCheckedChange={(v) => setVals({ ...vals, [f.key]: v ? 'true' : 'false' })}
                />
              </div>
            ) : (
              <>
                <Label htmlFor={f.key}>{f.label}</Label>
                {f.type === 'textarea' ? (
                  <Textarea
                    id={f.key}
                    value={vals[f.key]}
                    onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                    rows={f.type === 'textarea' ? f.textareaRows || 3 : 3}
                    placeholder={f.placeholder}
                    className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                  />
                ) : f.type === 'select' ? (
                  <select
                    id={f.key}
                    value={vals[f.key]}
                    onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                    className="w-full h-9 rounded-md border border-[var(--brd)] bg-[var(--brand-bg)]/50 px-3 text-sm"
                  >
                    {f.options.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : f.type === 'image' ? (
                  <>
                    <ImagePicker
                      value={vals[f.key]}
                      onChange={(url) => setVals({ ...vals, [f.key]: url })}
                      folder={f.folder || 'Brand'}
                      placeholder="Upload or paste image URL"
                    />
                    {vals[f.key] && (
                      <div className="mt-2 rounded-xl overflow-hidden border border-[var(--brd)] bg-[var(--brand-card)] p-2 max-w-[200px]">
                        <img src={vals[f.key]} alt="Preview" className="w-full h-auto rounded-lg" />
                      </div>
                    )}
                  </>
                ) : (
                  <Input
                    id={f.key}
                    type={f.type === 'number' ? 'number' : 'text'}
                    value={vals[f.key]}
                    onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                  />
                )}
                {f.help && <p className="text-xs text-[var(--brand-fg)]/40">{f.help}</p>}
              </>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-end pt-2 border-t border-[var(--brd)]">
        <Button onClick={save} disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
          Save Changes
        </Button>
      </div>
    </Card>
  )
}
