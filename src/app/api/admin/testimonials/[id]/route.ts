import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const item = await db.testimonial.findUnique({ where: { id } })
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(item)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    const body = await req.json()
    const { name, role, message, rating, avatar, order, enabled } = body
    const item = await db.testimonial.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: String(name).slice(0, 200) }),
        ...(role !== undefined && { role: String(role).slice(0, 200) }),
        ...(message !== undefined && { message: String(message).slice(0, 5000) }),
        ...(rating !== undefined && { rating: Number(rating) }),
        ...(avatar !== undefined && { avatar: String(avatar) }),
        ...(order !== undefined && { order: Number(order) }),
        ...(enabled !== undefined && { enabled: !!enabled }),
      },
    })
    invalidateSettingsCache()
    return NextResponse.json(item)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to update testimonial' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { id } = await params
    await db.testimonial.delete({ where: { id } })
    invalidateSettingsCache()
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to delete testimonial' }, { status: 500 })
  }
}
