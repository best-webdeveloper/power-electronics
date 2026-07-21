import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  try {
    const body = await req.json()
    const { url, label = '', isMain = false, order } = body || {}
    if (!url) {
      return NextResponse.json({ error: 'URL required' }, { status: 400 })
    }
    // ensure product exists
    const product = await db.product.findUnique({ where: { id } })
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })

    const maxOrder = await db.productImage.aggregate({
      where: { productId: id },
      _max: { order: true },
    })
    const nextOrder = order ?? (maxOrder._max.order ?? -1) + 1

    // If isMain, unset others
    if (isMain) {
      await db.productImage.updateMany({
        where: { productId: id, isMain: true },
        data: { isMain: false },
      })
    }

    const image = await db.productImage.create({
      data: {
        productId: id,
        url: String(url),
        label: String(label),
        isMain: !!isMain,
        order: nextOrder,
      },
    })
    invalidateSettingsCache()
    return NextResponse.json({ image })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to add image' }, { status: 500 })
  }
}
