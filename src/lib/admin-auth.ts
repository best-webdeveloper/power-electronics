import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import crypto from 'crypto'

const SESSION_COOKIE = 'pe_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 8 // 8 hours

/**
 * =====================================================================
 *  ADMIN PASSWORD — single source of truth
 * =====================================================================
 *  This is the ONE password that grants access to /admin.
 *
 *  It is checked with strict equality (===), so:
 *    - correct password  →  granted
 *    - any other value   →  rejected
 *
 *  This password is AUTHORITATIVE. It intentionally ignores:
 *    • the ADMIN_PASSWORD environment variable
 *    • any value stored in the database (security.adminPassword)
 *
 *  This guarantees the same password works in every environment
 *  (local dev, preview, Vercel production) with zero configuration.
 *
 *  To change the password: edit the value below and redeploy.
 * =====================================================================
 */
const CONFIGURED_ADMIN_PASSWORD = 'popular2026'

/**
 * Sessions are persisted in the Setting table under key `session.<token>`
 * so they survive HMR / server restarts in dev. Value = expiry epoch ms.
 */

export async function verifyPassword(password: string): Promise<boolean> {
  // The code-configured password is authoritative.
  // Env vars and DB-stored values are intentionally ignored so the
  // password is identical in every environment with no configuration.
  return password === CONFIGURED_ADMIN_PASSWORD
}

export async function createSession(): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex')
  const expires = Date.now() + SESSION_TTL_MS
  await db.setting.upsert({
    where: { id: `session.${token}` },
    update: { value: String(expires) },
    create: { id: `session.${token}`, value: String(expires) },
  })
  return token
}

export async function validateSession(token: string | undefined | null): Promise<boolean> {
  if (!token) return false
  const row = await db.setting.findUnique({ where: { id: `session.${token}` } })
  if (!row) return false
  const expires = Number(row.value)
  if (Number.isNaN(expires) || expires < Date.now()) {
    // expired — clean up
    await db.setting.delete({ where: { id: `session.${token}` } }).catch(() => {})
    return false
  }
  return true
}

export async function destroySession(token: string | undefined | null) {
  if (!token) return
  await db.setting.delete({ where: { id: `session.${token}` } }).catch(() => {})
}

export async function requireAdmin(): Promise<boolean> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  return validateSession(token)
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE
export const SESSION_COOKIE_TTL = SESSION_TTL_MS
