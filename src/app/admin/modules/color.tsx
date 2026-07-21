'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Save, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'

const FIELDS = [
  { key: 'color.primary', label: 'Primary', default: '#d4a35a' },
  { key: 'color.primaryForeground', label: 'Primary Foreground', default: '#0a0a0b' },
  { key: 'color.accent', label: 'Accent', default: '#e8c486' },
  { key: 'color.background', label: 'Background', default: '#0a0a0b' },
  { key: 'color.foreground', label: 'Foreground', default: '#f5f5f4' },
  { key: 'color.card', label: 'Card', default: '#131315' },
  { key: 'color.muted', label: 'Muted', default: '#1c1c1f' },
  { key: 'color.border', label: 'Border', default: '#27272a' },
]

export function ColorModule() {
  const [vals, setVals] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        const s = d.settings || {}
        const next: Record<string, string> = {}
        for (const f of FIELDS) next[f.key] = s[f.key] || f.default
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
      toast.success('Color scheme saved · reload the site to see changes')
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }

  function reset() {
    const next: Record<string, string> = {}
    for (const f of FIELDS) next[f.key] = f.default
    setVals(next)
    toast.info('Reset to defaults — click Save to apply')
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
      <Card className="glass p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map((f) => (
            <div key={f.key} className="space-y-2">
              <Label>{f.label}</Label>
              <div className="flex gap-2 items-center">
                <div className="relative h-9 w-12 shrink-0 rounded-md overflow-hidden border border-[var(--brd)]">
                  <input
                    type="color"
                    value={vals[f.key] || f.default}
                    onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                    className="absolute inset-0 h-full w-full cursor-pointer p-0 border-0"
                  />
                </div>
                <Input
                  value={vals[f.key] || ''}
                  onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                  className="bg-[var(--brand-bg)]/50 border-[var(--brd)] flex-1 font-mono text-sm"
                  placeholder={f.default}
                />
              </div>
              <code className="text-[10px] text-[var(--brand-fg)]/40">{f.key}</code>
            </div>
          ))}
        </div>
        {/* Live preview */}
        <div className="mt-6 pt-4 border-t border-[var(--brd)]">
          <p className="text-xs text-[var(--brand-fg)]/50 mb-2">Live preview</p>
          <div
            className="rounded-xl p-4 flex flex-wrap gap-3"
            style={{
              background: vals['color.background'] || '#0a0a0b',
              border: `1px solid ${vals['color.border'] || '#27272a'}`,
            }}
          >
            <div
              className="rounded-lg px-4 py-2 text-sm font-medium"
              style={{
                background: vals['color.primary'] || '#d4a35a',
                color: vals['color.primaryForeground'] || '#0a0a0b',
              }}
            >
              Primary Button
            </div>
            <div
              className="rounded-lg px-4 py-2 text-sm font-medium border"
              style={{
                background: vals['color.card'] || '#131315',
                color: vals['color.foreground'] || '#f5f5f4',
                borderColor: vals['color.border'] || '#27272a',
              }}
            >
              Card text sample
            </div>
            <div
              className="rounded-lg px-4 py-2 text-sm"
              style={{
                background: vals['color.muted'] || '#1c1c1f',
                color: vals['color.accent'] || '#e8c486',
              }}
            >
              Accent on muted
            </div>
          </div>
        </div>
      </Card>
      <div className="flex justify-between">
        <Button variant="outline" onClick={reset} className="border-[var(--brd)] bg-transparent hover:bg-[var(--brand-card)]">
          <RotateCcw className="h-4 w-4 mr-1" /> Reset to defaults
        </Button>
        <Button onClick={save} disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
          Save Color Scheme
        </Button>
      </div>
    </div>
  )
}
