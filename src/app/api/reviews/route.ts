import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET approved reviews for a product (or all if no productId)
export async function GET(req: NextRequest) {
  const productId = req.nextUrl.searchParams.get('productId')
  const where: any = { approved: true }
  if (productId) where.productId = productId

  const reviews = await db.review.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })

  // Calculate average rating
  const avg = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0

  return NextResponse.json({ reviews, average: Math.round(avg * 10) / 10, count: reviews.length })
}

// POST a new review (public, requires approval)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { productId, name, rating, title, comment } = body

    if (!productId || !name) {
      return NextResponse.json({ error: 'Product ID and name are required' }, { status: 400 })
    }

    const r = Number(rating)
    if (isNaN(r) || r < 1 || r > 5) {
      return NextResponse.json({ error: 'Rating must be 1-5' }, { status: 400 })
    }

    // Verify product exists
    const product = await db.product.findUnique({ where: { id: String(productId) } })
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const review = await db.review.create({
      data: {
        productId: String(productId),
        name: String(name).slice(0, 100),
        rating: r,
        title: String(title || '').slice(0, 200),
        comment: String(comment || '').slice(0, 2000),
      },
    })

    return NextResponse.json({ ok: true, id: review.id })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
  }
}
