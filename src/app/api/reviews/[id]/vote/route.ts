import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/reviews/[id]/vote — increment helpful count
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Simple duplicate prevention via cookie
    const cookieHeader = req.headers.get('cookie') || ''
    const votedKey = `pe-voted-${id}`
    if (cookieHeader.includes(votedKey)) {
      return NextResponse.json({ error: 'Already voted' }, { status: 409 })
    }

    const review = await db.review.update({
      where: { id },
      data: { helpful: { increment: 1 } },
      select: { helpful: true },
    })

    const res = NextResponse.json({ ok: true, helpful: review.helpful })
    res.cookies.set(votedKey, '1', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    })
    return res
  } catch (e) {
    return NextResponse.json({ error: 'Failed to vote' }, { status: 500 })
  }
}
