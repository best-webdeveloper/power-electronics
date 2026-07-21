import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

function slugify(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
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
    const { name, slug, order } = body || {}
    const data: any = {}
    if (name !== undefined) data.name = String(name)
    if (slug !== undefined) {
      const s = slug ? slugify(slug) : slugify(name || '')
      data.slug = s
    }
    if (order !== undefined) data.order = Number(order)
    const category = await db.category.update({ where: { id }, data })
    invalidateSettingsCache()
    return NextResponse.json({ category })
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
  // Unset products' categoryId first (SQLite can't validate, do explicit)
  await db.product.updateMany({ where: { categoryId: id }, data: { categoryId: null } })
  await db.category.delete({ where: { id } })
  invalidateSettingsCache()
  return NextResponse.json({ ok: true })
}
