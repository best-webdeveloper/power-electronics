'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, Save, Maximize, MoveVertical, ExternalLink, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'

export function HeroImageModule() {
  const [imageSize, setImageSize] = useState(24)
  const [imageOffsetY, setImageOffsetY] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [heroImage, setHeroImage] = useState('')
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>()

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/settings')
      if (!res.ok) throw new Error()
      const data = await res.json()
      const s = data.settings || {}
      setImageSize(Number(s['hero.imageSize']) || 24)
      setImageOffsetY(Number(s['hero.imageOffsetY']) || 0)
      setHeroImage(s['brand.heroImage'] || '/uploads/hero-product.jpg')
    } catch {
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // Auto-save with debounce when sliders change (after initial load)
  const save = useCallback(async (size: number, offsetY: number) => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: {
            'hero.imageSize': String(size),
            'hero.imageOffsetY': String(offsetY),
          },
        }),
      })
      if (!res.ok) throw new Error()
    } catch {
      toast.error('Failed to save')
    } finally {
      setSaving(false)
    }
  }, [])

  // Debounced save + iframe refresh on slider change
  const onSizeChange = (val: number) => {
    setImageSize(val)
    if (refreshTimer.current) clearTimeout(refreshTimer.current)
    refreshTimer.current = setTimeout(() => {
      save(val, imageOffsetY)
      // Refresh iframe to show changes
      if (iframeRef.current) {
        iframeRef.current.src = iframeRef.current.src
      }
    }, 600)
  }

  const onOffsetChange = (val: number) => {
    setImageOffsetY(val)
    if (refreshTimer.current) clearTimeout(refreshTimer.current)
    refreshTimer.current = setTimeout(() => {
      save(imageSize, val)
      if (iframeRef.current) {
        iframeRef.current.src = iframeRef.current.src
      }
    }, 600)
  }

  const refreshIframe = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src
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
      {/* Info card */}
      <Card className="glass p-4 border-[var(--brand-primary)]/20">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-[var(--brand-primary)]/15 flex items-center justify-center shrink-0">
            <Maximize className="h-4 w-4 text-[var(--brand-primary)]" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[var(--brand-fg)]">Hero Image Controls</div>
            <p className="text-xs text-[var(--brand-fg)]/55 mt-0.5">
              Adjust the hero image size and vertical position. Changes auto-save and the preview updates automatically. To change the image itself, use the Text Management module (Brand → Hero Image).
            </p>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Controls */}
        <Card className="glass p-5 space-y-6">
          <h3 className="text-sm font-semibold text-[var(--brand-fg)]/80">Image Settings</h3>

          {/* Size slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--brand-fg)]">
                <Maximize className="h-4 w-4 text-[var(--brand-primary)]" />
                Image Size
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={imageSize}
                  onChange={(e) => onSizeChange(Number(e.target.value) || 24)}
                  className="w-16 h-8 rounded-md border border-[var(--brd)] bg-[var(--brand-bg)]/50 px-2 text-sm text-center"
                  min={10}
                  max={50}
                  step={1}
                />
                <span className="text-xs text-[var(--brand-fg)]/50">rem</span>
              </div>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={1}
              value={imageSize}
              onChange={(e) => onSizeChange(Number(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-[var(--brand-bg)] accent-[var(--brand-primary)]"
            />
            <div className="flex justify-between text-[10px] text-[var(--brand-fg)]/40">
              <span>Small (10)</span>
              <span>Default (24)</span>
              <span>Huge (50)</span>
            </div>
          </div>

          {/* Vertical offset slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--brand-fg)]">
                <MoveVertical className="h-4 w-4 text-[var(--brand-primary)]" />
                Vertical Position
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={imageOffsetY}
                  onChange={(e) => onOffsetChange(Number(e.target.value) || 0)}
                  className="w-16 h-8 rounded-md border border-[var(--brd)] bg-[var(--brand-bg)]/50 px-2 text-sm text-center"
                  min={-20}
                  max={20}
                  step={0.5}
                />
                <span className="text-xs text-[var(--brand-fg)]/50">rem</span>
              </div>
            </div>
            <input
              type="range"
              min={-20}
              max={20}
              step={0.5}
              value={imageOffsetY}
              onChange={(e) => onOffsetChange(Number(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-[var(--brand-bg)] accent-[var(--brand-primary)]"
            />
            <div className="flex justify-between text-[10px] text-[var(--brand-fg)]/40">
              <span>↑ Up (-20)</span>
              <span>Center (0)</span>
              <span>↓ Down (+20)</span>
            </div>
          </div>

          {/* Save status */}
          <div className="flex items-center justify-between pt-3 border-t border-[var(--brd)]">
            <div className="flex items-center gap-2 text-xs text-[var(--brand-fg)]/50">
              {saving ? (
                <><Loader2 className="h-3 w-3 animate-spin" /> Saving...</>
              ) : (
                <span className="text-emerald-400">✓ Auto-saved</span>
              )}
            </div>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-primary)] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open full site
            </a>
          </div>

          {/* Quick presets */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--brand-fg)]/60">Quick Presets</div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { onSizeChange(16); onOffsetChange(0) }}
                className="rounded-full glass px-3 py-1.5 text-xs text-[var(--brand-fg)]/70 hover:bg-white/10 transition"
              >
                Small (16rem)
              </button>
              <button
                onClick={() => { onSizeChange(24); onOffsetChange(0) }}
                className="rounded-full glass px-3 py-1.5 text-xs text-[var(--brand-fg)]/70 hover:bg-white/10 transition"
              >
                Default (24rem)
              </button>
              <button
                onClick={() => { onSizeChange(32); onOffsetChange(0) }}
                className="rounded-full glass px-3 py-1.5 text-xs text-[var(--brand-fg)]/70 hover:bg-white/10 transition"
              >
                Large (32rem)
              </button>
              <button
                onClick={() => { onSizeChange(40); onOffsetChange(0) }}
                className="rounded-full glass px-3 py-1.5 text-xs text-[var(--brand-fg)]/70 hover:bg-white/10 transition"
              >
                Huge (40rem)
              </button>
            </div>
          </div>
        </Card>

        {/* Live Preview */}
        <Card className="glass p-3">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-semibold text-[var(--brand-fg)]/70">Live Preview</span>
            <button
              onClick={refreshIframe}
              className="inline-flex items-center gap-1 text-[10px] text-[var(--brand-fg)]/50 hover:text-[var(--brand-primary)] transition"
            >
              <RefreshCw className="h-3 w-3" />
              Refresh
            </button>
          </div>
          <div className="relative rounded-xl overflow-hidden border border-[var(--brd)] bg-[var(--brand-bg)]" style={{ height: '400px' }}>
            <iframe
              ref={iframeRef}
              src="/"
              className="absolute inset-0 w-full h-full"
              title="Homepage Preview"
              style={{ border: 'none' }}
            />
          </div>
          <p className="text-[10px] text-[var(--brand-fg)]/40 mt-2 px-1">
            Preview shows the live homepage. Changes auto-save and refresh after ~0.6s.
          </p>
        </Card>
      </div>
    </div>
  )
}
