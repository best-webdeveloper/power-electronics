import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/admin-auth'
import { createWriteStream, readdirSync, statSync, existsSync, readFileSync, unlinkSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'

// Directories and files to EXCLUDE from the zip
// Note: 'upload' excluded only at project root level (the original uploaded images folder)
const EXCLUDE_DIRS = ['node_modules', '.next', '.git', 'db', 'agent-ctx', 'mini-services', 'examples', 'download', 'scripts']
const EXCLUDE_ROOT_DIRS = ['upload'] // Only exclude at root level
const EXCLUDE_FILES = ['dev.log', 'server.log', '.env', 'bun.lock', 'custom.db', 'dev.out.log', 'test-download.zip', 'updated-source.zip']

function addDirectoryToArchive(archive: any, dirPath: string, rootPath: string, isRoot: boolean = false) {
  const items = readdirSync(dirPath)
  for (const item of items) {
    const fullPath = join(dirPath, item)
    const relativePath = fullPath.replace(rootPath + '/', '')

    // Skip excluded dirs (everywhere) and root-only dirs
    if (EXCLUDE_DIRS.includes(item)) continue
    if (isRoot && EXCLUDE_ROOT_DIRS.includes(item)) continue
    if (EXCLUDE_FILES.includes(item)) continue

    let stat
    try {
      stat = statSync(fullPath)
    } catch {
      continue
    }

    if (stat.isDirectory()) {
      addDirectoryToArchive(archive, fullPath, rootPath, false)
    } else {
      if (stat.size > 10 * 1024 * 1024) continue
      archive.file(fullPath, { name: relativePath })
    }
  }
}

export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const projectRoot = process.cwd()
    const tmpDir = tmpdir()
    const zipPath = join(tmpDir, `power-electronics-source-${Date.now()}.zip`)

    // archiver v8 uses class-based API
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ZipArchive } = require('archiver')
    const archive = new ZipArchive({ zlib: { level: 9 } })
    const output = createWriteStream(zipPath)

    archive.pipe(output)

    // Add all project files
    addDirectoryToArchive(archive, projectRoot, projectRoot, true)

    // Include upload directory with images
    const uploadsDir = join(projectRoot, 'public', 'uploads')
    if (existsSync(uploadsDir)) {
      const uploadFiles = readdirSync(uploadsDir)
      for (const file of uploadFiles) {
        const filePath = join(uploadsDir, file)
        let stat
        try {
          stat = statSync(filePath)
        } catch {
          continue
        }
        if (stat.isFile() && stat.size < 10 * 1024 * 1024) {
          archive.file(filePath, { name: `public/uploads/${file}` })
        }
      }
    }

    await archive.finalize()

    await new Promise<void>((resolve, reject) => {
      output.on('close', resolve)
      output.on('error', reject)
    })

    const zipBuffer = readFileSync(zipPath)
    unlinkSync(zipPath)

    return new NextResponse(zipBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="power-electronics-source.zip"`,
        'Content-Length': zipBuffer.length.toString(),
      },
    })
  } catch (e: any) {
    console.error('Download source error:', e?.message)
    return NextResponse.json({ error: 'Failed to create zip: ' + (e?.message || 'Unknown') }, { status: 500 })
  }
}
