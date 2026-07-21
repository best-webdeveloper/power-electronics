import { NextRequest, NextResponse } from 'next/server'
import { verifyPassword, createSession, destroySession, SESSION_COOKIE_NAME, SESSION_COOKIE_TTL } from '@/lib/admin-auth'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json()
    if (!password) {
      return NextResponse.json({ error: 'Password required' }, { status: 400 })
    }
    const ok = await verifyPassword(password)
    if (!ok) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
    }
    const token = await createSession()
    const res = NextResponse.json({ ok: true })
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_COOKIE_TTL / 1000,
    })
    return res
  } catch (e) {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}

export async function DELETE() {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE_NAME)?.value
  await destroySession(token)
  const res = NextResponse.json({ ok: true })
  res.cookies.delete(SESSION_COOKIE_NAME)
  return res
}
