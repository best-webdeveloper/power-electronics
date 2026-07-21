import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    const body = await req.json()
    const { approved, rating, title, comment } = body

    const review = await db.review.update({
      where: { id },
      data: {
        ...(approved !== undefined && { approved: !!approved }),
        ...(rating !== undefined && { rating: Number(rating) }),
        ...(title !== undefined && { title: String(title) }),
        ...(comment !== undefined && { comment: String(comment) }),
      },
    })
    return NextResponse.json(review)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    await db.review.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 })
  }
}
