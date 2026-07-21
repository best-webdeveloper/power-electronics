import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const items = await db.galleryItem.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json({ items })
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const { url, caption = '', order } = body || {}
    if (!url) return NextResponse.json({ error: 'URL required' }, { status: 400 })
    const maxOrder = await db.galleryItem.aggregate({ _max: { order: true } })
    const nextOrder = order ?? (maxOrder._max.order ?? -1) + 1
    const item = await db.galleryItem.create({
      data: { url: String(url), caption: String(caption), order: nextOrder },
    })
    invalidateSettingsCache()
    return NextResponse.json({ item })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to create' }, { status: 500 })
  }
}
