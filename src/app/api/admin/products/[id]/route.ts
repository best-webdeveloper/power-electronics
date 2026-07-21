import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const product = await db.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: 'asc' } },
      category: true,
    },
  })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ product })
}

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
    const {
      name,
      brand,
      model,
      categoryId,
      featured,
      available,
      description,
      specs,
      price,
    } = body || {}

    const data: any = {}
    if (name !== undefined) data.name = String(name)
    if (brand !== undefined) data.brand = String(brand)
    if (model !== undefined) data.model = String(model)
    if (categoryId !== undefined) data.categoryId = categoryId || null
    if (featured !== undefined) data.featured = !!featured
    if (available !== undefined) data.available = !!available
    if (description !== undefined) data.description = String(description)
    if (specs !== undefined)
      data.specs = typeof specs === 'string' ? specs : JSON.stringify(specs || [])
    if (price !== undefined) data.price = String(price)

    const product = await db.product.update({
      where: { id },
      data,
      include: { images: { orderBy: { order: 'asc' } }, category: true },
    })
    invalidateSettingsCache()
    return NextResponse.json({ product })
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
  // ProductImage has onDelete: Cascade — images auto-deleted
  await db.product.delete({ where: { id } })
  invalidateSettingsCache()
  return NextResponse.json({ ok: true })
}
