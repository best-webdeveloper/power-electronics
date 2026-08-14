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
 *  It is used as the password UNTIL the admin explicitly sets a new
 *  password from the Security panel (Admin → Advanced Settings →
 *  Security → Change Admin Password). Once a new password is set from
 *  that panel, it is persisted in the database AND a flag
 *  (`security.passwordCustomized`) is set to mark that a custom
 *  password is now in effect.
 *
 *  IMPORTANT — why this design:
 *    The previous (broken) version of this file wrote password changes
 *    to the database but never actually read them back, leaving stale
 *    `security.adminPassword` rows in some deployments. To make sure
 *    the default password below ALWAYS works right after deploying
 *    this code (regardless of any stale DB rows), we only trust the
 *    DB-stored password when the `security.passwordCustomized` flag is
 *    explicitly set to "true" — and that flag is ONLY ever set by the
 *    new Security panel's "Change Password" action.
 *
 *  Environment variables (`ADMIN_PASSWORD`) are intentionally ignored
 *  so the password is identical in every environment with no extra
 *  configuration.
 *
 *  To reset the password back to this default, run this SQL against
 *  your database:
 *    DELETE FROM "Setting" WHERE id IN
 *      ('security.adminPassword', 'security.passwordCustomized');
 * =====================================================================
 */
const CONFIGURED_ADMIN_PASSWORD = 'power2026'

/**
 * Setting keys used to persist a custom admin password.
 */
export const ADMIN_PASSWORD_SETTING_KEY = 'security.adminPassword'
export const PASSWORD_CUSTOMIZED_FLAG_KEY = 'security.passwordCustomized'

/**
 * Returns true if the admin has explicitly set a custom password via
 * the Security panel (using THIS version of the code). Only then do we
 * trust the DB-stored password value.
 */
async function isPasswordCustomized(): Promise<boolean> {
  try {
    const row = await db.setting.findUnique({
      where: { id: PASSWORD_CUSTOMIZED_FLAG_KEY },
    })
    return row?.value === 'true'
  } catch {
    return false
  }
}

/**
 * Returns the currently effective admin password.
 *
 * Resolution order:
 *   1. If `security.passwordCustomized` is "true" AND a
 *      `security.adminPassword` row exists, use that DB value.
 *   2. Otherwise, use the `CONFIGURED_ADMIN_PASSWORD` constant above.
 *
 * This guarantees the default password (`power2026`) works on a fresh
 * deploy AND survives any stale `security.adminPassword` rows left in
 * the database by the old (broken) version of this code.
 */
export async function getEffectiveAdminPassword(): Promise<string> {
  if (await isPasswordCustomized()) {
    try {
      const row = await db.setting.findUnique({
        where: { id: ADMIN_PASSWORD_SETTING_KEY },
      })
      if (row && row.value) return row.value
    } catch {
      // ignore DB errors — fall back to default
    }
  }
  return CONFIGURED_ADMIN_PASSWORD
}

/**
 * Sessions are persisted in the Setting table under key `session.<token>`
 * so they survive HMR / server restarts in dev. Value = expiry epoch ms.
 */

export async function verifyPassword(password: string): Promise<boolean> {
  const effective = await getEffectiveAdminPassword()
  return password === effective
}

/**
 * Persists a new admin password to the database AND marks the
 * `security.passwordCustomized` flag so future logins use the DB value
 * instead of the default.
 */
export async function setAdminPassword(newPassword: string): Promise<void> {
  await db.setting.upsert({
    where: { id: ADMIN_PASSWORD_SETTING_KEY },
    update: { value: String(newPassword) },
    create: { id: ADMIN_PASSWORD_SETTING_KEY, value: String(newPassword) },
  })
  await db.setting.upsert({
    where: { id: PASSWORD_CUSTOMIZED_FLAG_KEY },
    update: { value: 'true' },
    create: { id: PASSWORD_CUSTOMIZED_FLAG_KEY, value: 'true' },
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
