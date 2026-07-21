import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  const items = await db.faq.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const { question, answer, category, order, enabled } = body
    if (!question || !answer) {
      return NextResponse.json({ error: 'Question and answer are required' }, { status: 400 })
    }
    const item = await db.faq.create({
      data: {
        question: String(question).slice(0, 500),
        answer: String(answer).slice(0, 5000),
        category: String(category || 'General').slice(0, 100),
        order: Number(order) || 0,
        enabled: enabled !== false,
      },
    })
    invalidateSettingsCache()
    return NextResponse.json(item)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to create FAQ' }, { status: 500 })
  }
}
