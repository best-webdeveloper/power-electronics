import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'

export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { searchParams } = new URL(req.url)
  const folder = searchParams.get('folder')
  const where = folder ? { folder } : {}
  const items = await db.mediaItem.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })
  const folders = await db.mediaItem.findMany({
    select: { folder: true },
    distinct: ['folder'],
  })
  return NextResponse.json({ items, folders: folders.map((f) => f.folder) })
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const { url, name, folder = 'default', type = 'image' } = body || {}
    if (!url || !name) {
      return NextResponse.json({ error: 'url and name required' }, { status: 400 })
    }
    const item = await db.mediaItem.create({
      data: {
        url: String(url),
        name: String(name),
        folder: String(folder),
        type: String(type),
      },
    })
    invalidateSettingsCache()
    return NextResponse.json({ item })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed to create media' }, { status: 500 })
  }
}
