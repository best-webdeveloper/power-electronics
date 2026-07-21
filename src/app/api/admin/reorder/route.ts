import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

const ALLOWED = new Set(['product', 'video', 'gallery', 'section', 'category'])

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const { type, ids } = body || {}
    if (!ALLOWED.has(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
    }
    if (!Array.isArray(ids)) {
      return NextResponse.json({ error: 'ids must be array' }, { status: 400 })
    }
    const modelMap: Record<string, any> = {
      product: db.product,
      video: db.video,
      gallery: db.galleryItem,
      section: db.section,
      category: db.category,
    }
    const model = modelMap[type]
    for (let i = 0; i < ids.length; i++) {
      await model.update({ where: { id: ids[i] }, data: { order: i } })
    }
    invalidateSettingsCache()
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to reorder' }, { status: 500 })
  }
}
