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
    const { platform, link, embedUrl, thumbnail, title, description, order, enabled } = body || {}
    const data: any = {}
    if (platform !== undefined) data.platform = String(platform)
    if (link !== undefined) data.link = String(link)
    if (embedUrl !== undefined) data.embedUrl = String(embedUrl)
    if (thumbnail !== undefined) data.thumbnail = String(thumbnail)
    if (title !== undefined) data.title = String(title)
    if (description !== undefined) data.description = String(description)
    if (order !== undefined) data.order = Number(order)
    if (enabled !== undefined) data.enabled = !!enabled
    const video = await db.video.update({ where: { id }, data })
    invalidateSettingsCache()
    return NextResponse.json({ video })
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
  await db.video.delete({ where: { id } })
  invalidateSettingsCache()
  return NextResponse.json({ ok: true })
}
