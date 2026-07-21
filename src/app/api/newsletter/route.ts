import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
    }
    const entry = {
      email: String(email).slice(0, 200).toLowerCase(),
      at: new Date().toISOString(),
    }
    const existing = await db.setting.findUnique({ where: { id: 'newsletter.list' } })
    const list = existing ? JSON.parse(existing.value || '[]') : []
    // avoid duplicates
    if (!list.some((e: any) => e.email === entry.email)) {
      list.push(entry)
      await db.setting.upsert({
        where: { id: 'newsletter.list' },
        update: { value: JSON.stringify(list) },
        create: { id: 'newsletter.list', value: JSON.stringify(list) },
      })
    }
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
  }
}
