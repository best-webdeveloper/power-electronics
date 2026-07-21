import { db } from '@/lib/db'

export type SettingsMap = Record<string, string>

// In-memory cache for settings (short TTL) so we don't hit DB on every render
let settingsCache: { data: SettingsMap; ts: number; version: string } | null = null
const TTL = 2000 // 2 seconds — very short so changes appear quickly

// Cache invalidation version — stored in DB so all serverless instances stay in sync
const CACHE_VERSION_KEY = '_cache_version'

async function getCacheVersion(): Promise<string> {
  try {
    const row = await db.setting.findUnique({ where: { id: CACHE_VERSION_KEY } })
    return row?.value || '0'
  } catch {
    return '0'
  }
}

async function incrementCacheVersion(): Promise<void> {
  try {
    const row = await db.setting.findUnique({ where: { id: CACHE_VERSION_KEY } })
    const next = String((Number(row?.value) || 0) + 1)
    if (row) {
      await db.setting.update({ where: { id: CACHE_VERSION_KEY }, data: { value: next } })
    } else {
      await db.setting.create({ data: { id: CACHE_VERSION_KEY, value: next } })
    }
  } catch {
    // ignore
  }
}

export async function getAllSettings(): Promise<SettingsMap> {
  const now = Date.now()

  // Check if we have a valid cache (within TTL AND same version)
  if (settingsCache && now - settingsCache.ts < TTL) {
    // Quick version check (only every few seconds to avoid DB hits)
    if (now - settingsCache.ts < 1000) {
      // Within 1 second — skip version check, return cache
      return settingsCache.data
    }
    // Check if version changed in DB
    const currentVersion = await getCacheVersion()
    if (currentVersion === settingsCache.version) {
      // Update timestamp but keep data
      settingsCache = { ...settingsCache, ts: now }
      return settingsCache.data
    }
  }

  // Fetch fresh data from DB
  const rows = await db.setting.findMany()
  const map: SettingsMap = {}
  for (const r of rows) map[r.id] = r.value
  const version = map[CACHE_VERSION_KEY] || '0'
  settingsCache = { data: map, ts: now, version }
  return map
}

export function getSetting(settings: SettingsMap, key: string, fallback = ''): string {
  return settings[key] ?? fallback
}

export async function invalidateSettingsCache() {
  // Clear in-memory cache
  settingsCache = null
  // Increment the DB version so other serverless instances know to refresh
  await incrementCacheVersion()
}

// Color settings -> CSS variables
export function settingsToCssVars(settings: SettingsMap): Record<string, string> {
  return {
    '--color-primary': settings['color.primary'] || '#d4a35a',
    '--color-primary-foreground': settings['color.primaryForeground'] || '#0a0a0b',
    '--color-accent': settings['color.accent'] || '#e8c486',
    '--bg': settings['color.background'] || '#0a0a0b',
    '--fg': settings['color.foreground'] || '#f5f5f4',
    '--card': settings['color.card'] || '#131315',
    '--muted': settings['color.muted'] || '#1c1c1f',
    '--brd': settings['color.border'] || '#27272a',
    '--radius': settings['layout.radius'] || '1rem',
    '--heading-size': settings['typo.headingSize'] || '3.5rem',
    '--body-size': settings['typo.bodySize'] || '1rem',
    '--letter-spacing': settings['typo.letterSpacing'] || '-0.02em',
    '--section-spacing': settings['layout.sectionSpacing'] || '6rem',
    '--max-width': settings['layout.maxWidth'] || '1200px',
  }
}

export async function getProducts() {
  return db.product.findMany({
    orderBy: { order: 'asc' },
    include: { images: { orderBy: { order: 'asc' } }, category: true },
  })
}

export async function getFeaturedProducts() {
  return db.product.findMany({
    where: { featured: true },
    orderBy: { order: 'asc' },
    include: { images: { orderBy: { order: 'asc' } }, category: true },
  })
}

export async function getVideos() {
  return db.video.findMany({
    where: { enabled: true },
    orderBy: { order: 'asc' },
  })
}

export async function getGallery() {
  return db.galleryItem.findMany({
    orderBy: { order: 'asc' },
  })
}

export async function getCategories() {
  return db.category.findMany({
    orderBy: { order: 'asc' },
  })
}

export async function getSections() {
  return db.section.findMany({
    orderBy: { order: 'asc' },
  })
}

export type Spec = { label: string; value: string }

export function parseSpecs(raw: string): Spec[] {
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed
    return []
  } catch {
    return []
  }
}

export async function getTestimonials() {
  return db.testimonial.findMany({
    where: { enabled: true },
    orderBy: { order: 'asc' },
  })
}

export async function getFaqs() {
  return db.faq.findMany({
    where: { enabled: true },
    orderBy: { order: 'asc' },
  })
}
