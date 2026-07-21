import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const rows = await db.setting.findMany()
  const settings: Record<string, string> = {}
  for (const r of rows) settings[r.id] = r.value
  return NextResponse.json({ settings })
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const updates: Record<string, string> = {}
    if (body?.updates && typeof body.updates === 'object') {
      for (const [k, v] of Object.entries(body.updates)) {
        updates[k] = String(v)
      }
    } else if (body?.key && body.value !== undefined) {
      updates[body.key] = String(body.value)
    } else {
      return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
    }

    for (const [k, v] of Object.entries(updates)) {
      await db.setting.upsert({
        where: { id: k },
        update: { value: v },
        create: { id: k, value: v },
      })
    }
    invalidateSettingsCache()
    return NextResponse.json({ ok: true, updated: Object.keys(updates) })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to save settings' }, { status: 500 })
  }
}
