import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  try {
    const body = await req.json()
    const { url, caption, order } = body || {}
    const data: any = {}
    if (url !== undefined) data.url = String(url)
    if (caption !== undefined) data.caption = String(caption)
    if (order !== undefined) data.order = Number(order)
    const item = await db.galleryItem.update({ where: { id }, data })
    invalidateSettingsCache()
    return NextResponse.json({ item })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  await db.galleryItem.delete({ where: { id } })
  invalidateSettingsCache()
  return NextResponse.json({ ok: true })
}
