import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, verifyPassword, setAdminPassword } from '@/lib/admin-auth'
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
    if (typeof newPassword !== 'string' || newPassword.length < 4) {
      return NextResponse.json({ error: 'New password must be at least 4 characters' }, { status: 400 })
    }
    if (newPassword.length > 200) {
      return NextResponse.json({ error: 'New password too long' }, { status: 400 })
    }
    const ok = await verifyPassword(oldPassword)
    if (!ok) {
      return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 })
    }
    // Persist the new password to the DB so it becomes the authoritative
    // password going forward (the default in admin-auth.ts is only a
    // fallback used until the first change).
    await setAdminPassword(newPassword)
    invalidateSettingsCache()
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed' }, { status: 500 })
  }
}
