import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id, imageId } = await params
  try {
    const body = await req.json()
    const { url, label, isMain, order } = body || {}

    const data: any = {}
    if (url !== undefined) data.url = String(url)
    if (label !== undefined) data.label = String(label)
    if (order !== undefined) data.order = Number(order)
    if (isMain !== undefined) {
      data.isMain = !!isMain
      if (isMain) {
        await db.productImage.updateMany({
          where: { productId: id, isMain: true, NOT: { id: imageId } },
          data: { isMain: false },
        })
      }
    }

    const image = await db.productImage.update({ where: { id: imageId }, data })
    invalidateSettingsCache()
    return NextResponse.json({ image })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to update image' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { imageId } = await params
  await db.productImage.delete({ where: { id: imageId } })
  invalidateSettingsCache()
  return NextResponse.json({ ok: true })
}
