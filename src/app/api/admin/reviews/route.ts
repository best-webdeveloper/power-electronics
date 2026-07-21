import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

// GET all reviews (admin — includes unapproved) + stats
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const reviews = await db.review.findMany({
    orderBy: { createdAt: 'desc' },
  })
  // Fetch product names separately
  const productIds = [...new Set(reviews.map((r) => r.productId))]
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, name: true },
  })
  const productMap = new Map(products.map((p) => [p.id, p.name]))
  const result = reviews.map((r) => ({
    ...r,
    product: { name: productMap.get(r.productId) || 'Unknown' },
  }))

  // Calculate stats
  const totalReviews = reviews.length
  const pendingCount = reviews.filter((r) => !r.approved).length
  const approvedCount = reviews.filter((r) => r.approved).length
  const totalVotes = reviews.reduce((sum, r) => sum + r.helpful, 0)
  const avgRating = reviews.length > 0
    ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : 0

  return NextResponse.json({
    reviews: result,
    stats: {
      total: totalReviews,
      pending: pendingCount,
      approved: approvedCount,
      totalVotes,
      avgRating,
    },
  })
}
