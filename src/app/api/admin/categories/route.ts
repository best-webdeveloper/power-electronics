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

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const categories = await db.category.findMany({
    orderBy: { order: 'asc' },
    include: { _count: { select: { products: true } } },
  })
  return NextResponse.json({ categories })
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const { name, slug = '', order } = body || {}
    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 })

    const finalSlug = slug ? slugify(slug) : slugify(name)
    // ensure unique slug
    const exists = await db.category.findUnique({ where: { slug: finalSlug } })
    if (exists) return NextResponse.json({ error: 'Slug already exists' }, { status: 400 })

    const maxOrder = await db.category.aggregate({ _max: { order: true } })
    const nextOrder = order ?? (maxOrder._max.order ?? -1) + 1

    const category = await db.category.create({
      data: { name: String(name), slug: finalSlug, order: nextOrder },
    })
    invalidateSettingsCache()
    return NextResponse.json({ category })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to create category' }, { status: 500 })
  }
}
