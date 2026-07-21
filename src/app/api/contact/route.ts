import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, message, product } = body
    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 })
    }
    const entry = {
      name: String(name).slice(0, 200),
      phone: String(phone).slice(0, 50),
      message: String(message || '').slice(0, 5000),
      product: String(product || '').slice(0, 200),
      at: new Date().toISOString(),
    }
    const existing = await db.setting.findUnique({ where: { id: 'contact.log' } })
    const log = existing ? JSON.parse(existing.value || '[]') : []
    log.unshift(entry)
    await db.setting.upsert({
      where: { id: 'contact.log' },
      update: { value: JSON.stringify(log.slice(0, 500)) },
      create: { id: 'contact.log', value: JSON.stringify(log.slice(0, 500)) },
    })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
