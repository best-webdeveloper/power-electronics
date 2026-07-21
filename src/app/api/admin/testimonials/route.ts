import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  const items = await db.testimonial.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const { name, role, message, rating, avatar, order, enabled } = body
    if (!name || !message) {
      return NextResponse.json({ error: 'Name and message are required' }, { status: 400 })
    }
    const item = await db.testimonial.create({
      data: {
        name: String(name).slice(0, 200),
        role: String(role || '').slice(0, 200),
        message: String(message).slice(0, 5000),
        rating: Number(rating) || 5,
        avatar: String(avatar || ''),
        order: Number(order) || 0,
        enabled: enabled !== false,
      },
    })
    invalidateSettingsCache()
    return NextResponse.json(item)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 })
  }
}
