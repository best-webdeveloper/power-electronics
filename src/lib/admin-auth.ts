import { db } from '@/lib/db'
import { cookies } from 'next/headers'
import crypto from 'crypto'

const SESSION_COOKIE = 'pe_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 8 // 8 hours

/**
 * =====================================================================
 *  ADMIN PASSWORD — default / fallback
 * =====================================================================
 *  This is the INITIAL password that grants access to /admin.
 *
 *  It is used as the fallback when no password has been set yet from
 *  the Security panel. Once an admin changes the password from the
 *  Security panel (Admin → Advanced Settings → Security), the new
 *  password is persisted in the database (Setting.id =
 *  `security.adminPassword`) and becomes the authoritative password.
 *
 *  To reset the password back to this default, simply delete the
 *  `security.adminPassword` row from the Setting table.
 * =====================================================================
 */
const CONFIGURED_ADMIN_PASSWORD = 'power2026'

/**
 * The Setting row that stores the current admin password (if it has
 * been changed from the default above).
 */
export const ADMIN_PASSWORD_SETTING_KEY = 'security.adminPassword'

/**
 * Returns the currently effective admin password.
 *
 * Resolution order:
 *   1. The value stored in the database under `security.adminPassword`
 *      (set by the admin from the Security panel) — if present.
 *   2. The `CONFIGURED_ADMIN_PASSWORD` constant above (the default).
 *
 * Environment variables (`ADMIN_PASSWORD`) are intentionally ignored
 * so the password is identical in every environment with no extra
 * configuration.
 */
export async function getEffectiveAdminPassword(): Promise<string> {
  try {
    const row = await db.setting.findUnique({
      where: { id: ADMIN_PASSWORD_SETTING_KEY },
    })
    if (row && row.value) return row.value
  } catch {
    // ignore DB errors — fall back to default
  }
  return CONFIGURED_ADMIN_PASSWORD
}

/**
 * Sessions are persisted in the Setting table under key `session.<token>`
 * so they survive HMR / server restarts in dev. Value = expiry epoch ms.
 */

export async function verifyPassword(password: string): Promise<boolean> {
  // The DB-stored password is authoritative if it exists; otherwise we
  // fall back to the code-configured default. Env vars are intentionally
  // ignored so the password is identical in every environment with no
  // configuration.
  const effective = await getEffectiveAdminPassword()
  return password === effective
}

/**
 * Persists a new admin password to the database so it becomes the
 * authoritative password going forward (until changed again).
 */
export async function setAdminPassword(newPassword: string): Promise<void> {
  await db.setting.upsert({
    where: { id: ADMIN_PASSWORD_SETTING_KEY },
    update: { value: String(newPassword) },
    create: { id: ADMIN_PASSWORD_SETTING_KEY, value: String(newPassword) },
  })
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
