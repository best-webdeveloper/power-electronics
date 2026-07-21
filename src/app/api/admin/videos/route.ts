import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const videos = await db.video.findMany({ orderBy: { order: 'asc' } })
  return NextResponse.json({ videos })
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const {
      platform = 'tiktok',
      link = '',
      embedUrl = '',
      thumbnail = '',
      title = '',
      description = '',
      order,
      enabled = true,
    } = body || {}
    if (!link) return NextResponse.json({ error: 'Link required' }, { status: 400 })
    const maxOrder = await db.video.aggregate({ _max: { order: true } })
    const nextOrder = order ?? (maxOrder._max.order ?? -1) + 1
    const video = await db.video.create({
      data: {
        platform: String(platform),
        link: String(link),
        embedUrl: String(embedUrl),
        thumbnail: String(thumbnail),
        title: String(title),
        description: String(description),
        order: nextOrder,
        enabled: !!enabled,
      },
    })
    invalidateSettingsCache()
    return NextResponse.json({ video })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to create video' }, { status: 500 })
  }
}
