import { db } from '@/lib/db'
import { cache } from 'react'

export type SettingsMap = Record<string, string>

// In-memory cache for settings (short TTL) so we don't hit DB on every render
let settingsCache: { data: SettingsMap; ts: number } | null = null
const TTL = 3000 // 3 seconds

export async function getAllSettings(): Promise<SettingsMap> {
  const now = Date.now()
  if (settingsCache && now - settingsCache.ts < TTL) {
    return settingsCache.data
  }
  const rows = await db.setting.findMany()
  const map: SettingsMap = {}
  for (const r of rows) map[r.id] = r.value
  settingsCache = { data: map, ts: now }
  return map
}

export function getSetting(settings: SettingsMap, key: string, fallback = ''): string {
  return settings[key] ?? fallback
}

export function invalidateSettingsCache() {
  settingsCache = null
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

export const getProducts = cache(async () => {
  return db.product.findMany({
    orderBy: { order: 'asc' },
    include: { images: { orderBy: { order: 'asc' } }, category: true },
  })
})

export const getFeaturedProducts = cache(async () => {
  return db.product.findMany({
    where: { featured: true },
    orderBy: { order: 'asc' },
    include: { images: { orderBy: { order: 'asc' } }, category: true },
  })
})

export const getVideos = cache(async () => {
  return db.video.findMany({
    where: { enabled: true },
    orderBy: { order: 'asc' },
  })
})

export const getGallery = cache(async () => {
  return db.galleryItem.findMany({
    orderBy: { order: 'asc' },
  })
})

export const getCategories = cache(async () => {
  return db.category.findMany({
    orderBy: { order: 'asc' },
  })
})

export const getSections = cache(async () => {
  return db.section.findMany({
    orderBy: { order: 'asc' },
  })
})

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

export const getTestimonials = cache(async () => {
  return db.testimonial.findMany({
    where: { enabled: true },
    orderBy: { order: 'asc' },
  })
})

export const getFaqs = cache(async () => {
  return db.faq.findMany({
    where: { enabled: true },
    orderBy: { order: 'asc' },
  })
})
