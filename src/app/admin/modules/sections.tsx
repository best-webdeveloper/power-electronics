'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { SortableList } from '../components/sortable'

type Section = { id: string; key: string; label: string; enabled: boolean; order: number }

export function SectionsModule() {
  const [items, setItems] = useState<Section[]>([])
  const [loading, setLoading] = useState(true)
  const [savingOrder, setSavingOrder] = useState(false)
  const [savingAll, setSavingAll] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/sections')
      const data = await res.json()
      setItems(data.sections || [])
    } catch {
      toast.error('Failed to load sections')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleReorder(next: Section[]) {
    setItems(next)
    setSavingOrder(true)
    try {
      await fetch('/api/admin/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'section', ids: next.map((i) => i.id) }),
      })
      toast.success('Order saved · frontend updates instantly')
    } catch {
      toast.error('Failed to save order')
    } finally {
      setSavingOrder(false)
    }
  }

  function toggle(id: string, enabled: boolean) {
    setItems((prev) => prev.map((s) => (s.id === id ? { ...s, enabled } : s)))
  }

  async function saveAll() {
    setSavingAll(true)
    try {
      await fetch('/api/admin/sections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items.map((s, i) => ({ id: s.id, enabled: s.enabled, order: i }))),
      })
      toast.success('Section settings saved')
      load()
    } catch {
      toast.error('Failed to save')
    } finally {
      setSavingAll(false)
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
    <div className="space-y-4">
      <Card className="glass p-4 border-[var(--brand-primary)]/20">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-[var(--brand-primary)]/15 flex items-center justify-center shrink-0">
            <svg className="h-4 w-4 text-[var(--brand-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold text-[var(--brand-fg)]">Dynamic Section Ordering</div>
            <p className="text-xs text-[var(--brand-fg)]/55 mt-0.5">
              Drag sections to reorder them on the live website. Toggle switches to show/hide sections. Hero is always first, Footer is always last — the middle sections follow the order below.
            </p>
          </div>
        </div>
      </Card>
      <p className="text-sm text-[var(--brand-fg)]/50">
        {savingOrder ? 'Saving order…' : `${items.length} sections — drag to reorder, toggle to show/hide.`}
      </p>
      <Card className="glass p-3">
        <SortableList items={items} onReorder={handleReorder} renderItem={(s) => (
          <div className="flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-3">
              <div className={`h-7 w-7 rounded-lg flex items-center justify-center text-[10px] font-bold ${s.enabled ? 'bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]' : 'bg-white/5 text-[var(--brand-fg)]/30'}`}>
                {s.order}
              </div>
              <div>
                <div className="text-sm font-medium">{s.label}</div>
                <code className="text-[10px] text-[var(--brand-fg)]/40">{s.key}</code>
              </div>
            </div>
            <Switch
              checked={s.enabled}
              onCheckedChange={(v) => toggle(s.id, v)}
            />
          </div>
        )} />
      </Card>
      <div className="flex justify-end">
        <Button onClick={saveAll} disabled={savingAll} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
          {savingAll ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
          Save All Changes
        </Button>
      </div>
    </div>
  )
}
