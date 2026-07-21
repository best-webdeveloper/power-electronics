import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const item = await db.faq.findUnique({ where: { id } })
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(item)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    const body = await req.json()
    const { question, answer, category, order, enabled } = body
    const item = await db.faq.update({
      where: { id },
      data: {
        ...(question !== undefined && { question: String(question).slice(0, 500) }),
        ...(answer !== undefined && { answer: String(answer).slice(0, 5000) }),
        ...(category !== undefined && { category: String(category).slice(0, 100) }),
        ...(order !== undefined && { order: Number(order) }),
        ...(enabled !== undefined && { enabled: !!enabled }),
      },
    })
    invalidateSettingsCache()
    return NextResponse.json(item)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to update FAQ' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    await db.faq.delete({ where: { id } })
    invalidateSettingsCache()
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to delete FAQ' }, { status: 500 })
  }
}
