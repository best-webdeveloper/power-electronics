import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Common bot user-agent patterns to filter out
const BOT_PATTERNS = [
  /bot/i,
  /crawler/i,
  /spider/i,
  /scraper/i,
  /headless/i,
  /puppeteer/i,
  /playwright/i,
  /agent-browser/i,
  /googlebot/i,
  /bingbot/i,
  /yandexbot/i,
  /baiduspider/i,
  /facebookexternalhit/i,
  /twitterbot/i,
  /linkedinbot/i,
  /whatsapp/i,
  /telegrambot/i,
  /applebot/i,
  /semrush/i,
  /ahrefs/i,
]

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const path = String(body.path || '/').slice(0, 200)
    const referrer = String(body.referrer || '').slice(0, 500)
    const userAgent = (req.headers.get('user-agent') || '').slice(0, 500)

    // Skip bots and crawlers
    if (BOT_PATTERNS.some((p) => p.test(userAgent))) {
      return NextResponse.json({ ok: true, skipped: true })
    }

    const now = new Date()
    const day = now.toISOString().slice(0, 10) // YYYY-MM-DD

    await db.visit.create({
      data: { path, referrer, userAgent, day },
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
