import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const products = await db.product.findMany({
    orderBy: { order: 'asc' },
    include: {
      images: { orderBy: { order: 'asc' } },
      category: true,
    },
  })
  return NextResponse.json({ products })
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const {
      name,
      brand = '',
      model = '',
      categoryId = null,
      featured = false,
      available = true,
      description = '',
      specs = '[]',
      price = '',
      images = [],
    } = body || {}

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const maxOrder = await db.product.aggregate({ _max: { order: true } })
    const nextOrder = (maxOrder._max.order ?? -1) + 1

    const product = await db.product.create({
      data: {
        name,
        brand: String(brand),
        model: String(model),
        categoryId: categoryId || null,
        featured: !!featured,
        available: !!available,
        description: String(description),
        specs: typeof specs === 'string' ? specs : JSON.stringify(specs || []),
        price: String(price),
        order: nextOrder,
        images: {
          create: Array.isArray(images)
            ? images.map((img: any, idx: number) => ({
                url: img.url || '',
                label: img.label || '',
                isMain: !!img.isMain,
                order: img.order ?? idx,
              }))
            : [],
        },
      },
      include: { images: true, category: true },
    })

    invalidateSettingsCache()
    return NextResponse.json({ product })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to create product' }, { status: 500 })
  }
}
