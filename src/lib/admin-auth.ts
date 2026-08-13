import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import crypto from 'crypto'

const SESSION_COOKIE = 'pe_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 8 // 8 hours

/**
 * Configured admin password for the Power Electronics CMS.
 * This is the real production password — there is no generic default.
 * It can be overridden at runtime via the ADMIN_PASSWORD env var or
 * changed from the admin Security panel (stored in the DB under
 * `security.adminPassword`).
 *
 * IMPORTANT: Do not share this password publicly.
 */
const CONFIGURED_ADMIN_PASSWORD = 'hey2026'

/**
 * Sessions are persisted in the Setting table under key `session.<token>`
 * so they survive HMR / server restarts in dev. Value = expiry epoch ms.
 */

export async function verifyPassword(password: string): Promise<boolean> {
  // Priority: ADMIN_PASSWORD env var > database setting > configured password
  const envPassword = process.env.ADMIN_PASSWORD
  if (envPassword) {
    return password === envPassword
  }
  const setting = await db.setting.findUnique({ where: { id: 'security.adminPassword' } })
  const expected = setting?.value || CONFIGURED_ADMIN_PASSWORD
  return password === expected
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
