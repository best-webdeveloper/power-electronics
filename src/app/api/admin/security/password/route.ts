import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin, verifyPassword } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const { oldPassword, newPassword } = await req.json()
    if (!oldPassword || !newPassword) {
      return NextResponse.json({ error: 'Old and new passwords required' }, { status: 400 })
    }
    if (newPassword.length < 4) {
      return NextResponse.json({ error: 'New password too short' }, { status: 400 })
    }
    const ok = await verifyPassword(oldPassword)
    if (!ok) {
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 })
    }
    await db.setting.upsert({
      where: { id: 'security.adminPassword' },
      update: { value: String(newPassword) },
      create: { id: 'security.adminPassword', value: String(newPassword) },
    })
    invalidateSettingsCache()
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed' }, { status: 500 })
  }
}
