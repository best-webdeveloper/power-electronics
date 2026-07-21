import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const [msgSetting, subSetting] = await Promise.all([
    db.setting.findUnique({ where: { id: 'contact.log' } }),
    db.setting.findUnique({ where: { id: 'newsletter.list' } }),
  ])
  let messages: any[] = []
  if (msgSetting?.value) {
    try {
      const parsed = JSON.parse(msgSetting.value)
      if (Array.isArray(parsed)) messages = parsed
    } catch {}
  }
  let subscribers: any[] = []
  if (subSetting?.value) {
    try {
      const parsed = JSON.parse(subSetting.value)
      if (Array.isArray(parsed)) subscribers = parsed
    } catch {}
  }
  return NextResponse.json({ messages, subscribers })
}

export async function DELETE() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  await db.setting.upsert({
    where: { id: 'contact.log' },
    update: { value: '[]' },
    create: { id: 'contact.log', value: '[]' },
  })
  invalidateSettingsCache()
  return NextResponse.json({ ok: true })
}
