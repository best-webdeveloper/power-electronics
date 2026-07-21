import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'
import { put } from '@vercel/blob'

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif']
const ALLOWED_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif']

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || 'default'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const ext = file.name.split('.').pop()?.toLowerCase() || ''
    if (!ALLOWED_EXTS.includes(ext)) {
      return NextResponse.json(
        { error: `Invalid file type. Allowed: ${ALLOWED_EXTS.join(', ')}` },
        { status: 400 }
      )
    }

    const id = crypto.randomUUID()
    const filename = `${folder}/${id}.${ext}`

    // Use Vercel Blob if token is available (production), otherwise fall back to local disk (dev)
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN

    if (blobToken) {
      // === Vercel Blob Storage (production) ===
      // Convert File to a proper Blob for the @vercel/blob put() function
      const arrayBuffer = await file.arrayBuffer()
      const blob = new Blob([arrayBuffer], { type: file.type || `image/${ext}` })

      const result = await put(filename, blob, {
        access: 'public',
        token: blobToken,
        contentType: file.type || `image/${ext}`,
      })

      // Create MediaItem record
      const mediaItem = await db.mediaItem.create({
        data: {
          url: result.url,
          name: file.name,
          folder,
          type: 'image',
        },
      })

      invalidateSettingsCache()

      return NextResponse.json({
        url: result.url,
        id: mediaItem.id,
        item: mediaItem,
      })
    } else {
      // === Local disk fallback (development) ===
      const { writeFile, mkdir } = await import('fs/promises')
      const { existsSync } = await import('fs')
      const path = await import('path')

      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true })
      }

      const localFilename = `${id}.${ext}`
      const filepath = path.join(uploadDir, localFilename)
      const bytes = await file.arrayBuffer()
      await writeFile(filepath, Buffer.from(bytes))

      const url = `/uploads/${localFilename}`

      const mediaItem = await db.mediaItem.create({
        data: {
          url,
          name: file.name,
          folder,
          type: 'image',
        },
      })

      invalidateSettingsCache()

      return NextResponse.json({
        url,
        id: mediaItem.id,
        item: mediaItem,
      })
    }
  } catch (e: any) {
    console.error('Upload error:', e?.message)
    return NextResponse.json({ error: 'Upload failed: ' + (e?.message || 'Unknown error') }, { status: 500 })
  }
}
