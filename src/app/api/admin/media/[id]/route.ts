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
    const { name, folder, url, type } = body || {}
    const data: any = {}
    if (name !== undefined) data.name = String(name)
    if (folder !== undefined) data.folder = String(folder)
    if (url !== undefined) data.url = String(url)
    if (type !== undefined) data.type = String(type)
    const item = await db.mediaItem.update({ where: { id }, data })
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
  await db.mediaItem.delete({ where: { id } })
  invalidateSettingsCache()
  return NextResponse.json({ ok: true })
}
