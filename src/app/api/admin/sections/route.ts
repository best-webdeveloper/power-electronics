import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const sections = await db.section.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json({ sections })
}

export async function PUT(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    // body may be: array of { id, enabled, order }  OR single { id, enabled, order }
    const list = Array.isArray(body) ? body : [body]
    for (const item of list) {
      if (!item?.id) continue
      const data: any = {}
      if (item.enabled !== undefined) data.enabled = !!item.enabled
      if (item.order !== undefined) data.order = Number(item.order)
      await db.section.update({ where: { id: item.id }, data })
    }
    invalidateSettingsCache()
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to update sections' }, { status: 500 })
  }
}
