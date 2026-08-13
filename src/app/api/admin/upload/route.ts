import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'
import { invalidateSettingsCache } from '@/lib/settings'
import { promises as fs } from 'fs'
import path from 'path'
import crypto from 'crypto'

/**
 * Upload endpoint for admin media.
 *
 * Accepts multipart/form-data:
 *   - file:   the image file (required)
 *   - folder: media folder name (optional, default "default")
 *
 * Storage strategy:
 *   1. If `BLOB_READ_WRITE_TOKEN` is configured, upload to Vercel Blob
 *      (works on Vercel and other serverless hosts).
 *   2. Otherwise, save to `public/uploads/` on the local filesystem
 *      (works in local dev and on self-hosted servers / VPS).
 *
 * Either way, a MediaItem row is created in the database and the
 * response returns `{ id, url, name, folder, type }` so the existing
 * ImagePicker and Media Library UIs can consume it.
 */

const MAX_BYTES = 10 * 1024 * 1024 // 10 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/svg+xml']
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg']

function sanitizeName(name: string): string {
  // Keep the original filename but strip any path components.
  const base = name.replace(/[\\/]/g, '').replace(/\.\.+/g, '.').trim()
  return base || 'upload'
}

function randomId(): string {
  return crypto.randomBytes(16).toString('hex')
}

function extForType(type: string, originalName: string): string {
  const map: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/avif': '.avif',
    'image/svg+xml': '.svg',
  }
  if (map[type]) return map[type]
  const ext = path.extname(originalName).toLowerCase()
  if (ALLOWED_EXT.includes(ext)) return ext
  return '.bin'
}

async function uploadToVercelBlob(file: File): Promise<string> {
  // Lazy import so the route still loads in environments without the
  // package installed (it IS in package.json, but this keeps things
  // defensive).
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { put } = require('@vercel/blob')
  const ext = extForType(file.type, file.name)
  const filename = `uploads/${randomId()}${ext}`
  const blob = await put(filename, file, {
    access: 'public',
    addRandomSuffix: false,
    contentType: file.type || undefined,
  })
  return blob.url
}

async function uploadToLocal(file: File): Promise<string> {
  const ext = extForType(file.type, file.name)
  const filename = `${randomId()}${ext}`
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  await fs.mkdir(uploadsDir, { recursive: true })
  const filePath = path.join(uploadsDir, filename)
  const arrayBuffer = await file.arrayBuffer()
  await fs.writeFile(filePath, Buffer.from(arrayBuffer))
  // Return a root-relative URL so it works regardless of basePath.
  return `/uploads/${filename}`
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const form = await req.formData()
    const file = form.get('file')
    const folder = (form.get('folder') as string) || 'default'

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    if (file.size === 0) {
      return NextResponse.json({ error: 'Uploaded file is empty' }, { status: 400 })
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 413 })
    }

    const originalName = sanitizeName(file.name)
    const contentType = (file.type || '').toLowerCase()
    const ext = path.extname(originalName).toLowerCase()
    const isAllowedType = ALLOWED_TYPES.includes(contentType) || ALLOWED_EXT.includes(ext)
    if (!isAllowedType) {
      return NextResponse.json({ error: 'Unsupported file type. Only images are allowed.' }, { status: 415 })
    }

    // Choose storage backend based on environment.
    const hasBlobToken = !!process.env.BLOB_READ_WRITE_TOKEN
    let url: string
    try {
      url = hasBlobToken ? await uploadToVercelBlob(file) : await uploadToLocal(file)
    } catch (e: any) {
      // If Vercel Blob fails for any reason, fall back to local storage
      // so uploads keep working (e.g. in preview/staging environments).
      if (hasBlobToken) {
        console.warn('Vercel Blob upload failed, falling back to local:', e?.message)
        url = await uploadToLocal(file)
      } else {
        throw e
      }
    }

    // Persist a MediaItem so the file shows up in the Media Library.
    const item = await db.mediaItem.create({
      data: {
        url,
        name: originalName,
        folder: String(folder || 'default'),
        type: 'image',
      },
    })
    invalidateSettingsCache()

    return NextResponse.json({
      id: item.id,
      url: item.url,
      name: item.name,
      folder: item.folder,
      type: item.type,
    })
  } catch (e: any) {
    console.error('Upload error:', e?.message)
    return NextResponse.json({ error: e?.message || 'Failed to upload file' }, { status: 500 })
  }
}
