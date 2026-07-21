'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Save, Phone, Mail, MapPin, Share2 } from 'lucide-react'
import { toast } from 'sonner'

type Keys = {
  'contact.phone1': string
  'contact.phone2': string
  'contact.email': string
  'contact.telegram': string
  'contact.address': string
  'contact.mapsLink': string
  'contact.hoursWeek': string
  'contact.hoursSunday': string
  'social.tiktok': string
  'social.instagram': string
  'social.facebook': string
}

const FIELDS: { key: keyof Keys; label: string; type?: 'text' | 'textarea'; icon?: any }[] = [
  { key: 'contact.phone1', label: 'Primary Phone', icon: Phone },
  { key: 'contact.phone2', label: 'Secondary Phone', icon: Phone },
  { key: 'contact.email', label: 'Email', icon: Mail },
  { key: 'contact.telegram', label: 'Telegram', icon: Share2 },
  { key: 'contact.address', label: 'Address', type: 'textarea', icon: MapPin },
  { key: 'contact.mapsLink', label: 'Google Maps Link', icon: MapPin },
  { key: 'contact.hoursWeek', label: 'Weekday Hours' },
  { key: 'contact.hoursSunday', label: 'Sunday Hours' },
  { key: 'social.tiktok', label: 'TikTok URL' },
  { key: 'social.instagram', label: 'Instagram URL' },
  { key: 'social.facebook', label: 'Facebook URL' },
]

export function ContactInfoModule() {
  const [vals, setVals] = useState<Keys>({
    'contact.phone1': '', 'contact.phone2': '', 'contact.email': '', 'contact.telegram': '',
    'contact.address': '', 'contact.mapsLink': '', 'contact.hoursWeek': '', 'contact.hoursSunday': '',
    'social.tiktok': '', 'social.instagram': '', 'social.facebook': '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        const s = d.settings || {}
        const next = {} as Keys
        for (const f of FIELDS) (next as any)[f.key] = s[f.key] || ''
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
      toast.success('Contact information saved')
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
    <div className="space-y-4">
      <Card className="glass p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map((f) => {
            const Icon = f.icon
            return (
              <div key={f.key} className={`space-y-2 ${f.type === 'textarea' ? 'sm:col-span-2' : ''}`}>
                <Label className="flex items-center gap-2">
                  {Icon && <Icon className="h-3.5 w-3.5 text-[var(--brand-primary)]" />}
                  {f.label}
                </Label>
                {f.type === 'textarea' ? (
                  <Textarea
                    value={vals[f.key]}
                    onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                    rows={2}
                    className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                  />
                ) : (
                  <Input
                    value={vals[f.key]}
                    onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}
                    className="bg-[var(--brand-bg)]/50 border-[var(--brd)]"
                  />
                )}
              </div>
            )
          })}
        </div>
        <div className="flex justify-end pt-2">
          <Button onClick={save} disabled={saving} className="bg-[var(--brand-primary)] text-[var(--brand-bg)] hover:bg-[var(--brand-accent)]">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
            Save Changes
          </Button>
        </div>
      </Card>
    </div>
  )
}
