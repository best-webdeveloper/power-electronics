import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const q = (url.searchParams.get('q') || '').trim()

  if (!q || q.length < 2) {
    return NextResponse.json({ products: [], faqs: [], gallery: [], videos: [] })
  }

  try {
    const [products, faqs, gallery, videos] = await Promise.all([
      db.product.findMany({
        where: {
          OR: [
            { name: { contains: q } },
            { brand: { contains: q } },
            { model: { contains: q } },
            { description: { contains: q } },
          ],
        },
        take: 8,
        include: { images: true },
      }),
      db.faq.findMany({
        where: {
          OR: [
            { question: { contains: q } },
            { answer: { contains: q } },
          ],
        },
        take: 5,
      }),
      db.galleryItem.findMany({
        where: {
          caption: { contains: q },
        },
        take: 6,
      }),
      db.video.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
          ],
        },
        take: 5,
      }),
    ])

    return NextResponse.json({
      products: products.map((p) => {
        // Build a context snippet from description if the query matches it
        let snippet = ''
        const descLower = p.description.toLowerCase()
        const qLower = q.toLowerCase()
        const matchIdx = descLower.indexOf(qLower)
        if (matchIdx >= 0) {
          const start = Math.max(0, matchIdx - 30)
          const end = Math.min(p.description.length, matchIdx + q.length + 60)
          snippet = (start > 0 ? '...' : '') + p.description.slice(start, end) + (end < p.description.length ? '...' : '')
        } else {
          snippet = p.description.slice(0, 100) + (p.description.length > 100 ? '...' : '')
        }
        return {
          id: p.id,
          name: p.name,
          brand: p.brand,
          image: p.images.find((im) => im.isMain)?.url || p.images[0]?.url || null,
          snippet,
        }
      }),
      faqs: faqs.map((f) => {
        // Build snippet from answer if query matches
        let snippet = ''
        const ansLower = f.answer.toLowerCase()
        const qLower = q.toLowerCase()
        const matchIdx = ansLower.indexOf(qLower)
        if (matchIdx >= 0) {
          const start = Math.max(0, matchIdx - 30)
          const end = Math.min(f.answer.length, matchIdx + q.length + 60)
          snippet = (start > 0 ? '...' : '') + f.answer.slice(start, end) + (end < f.answer.length ? '...' : '')
        } else {
          snippet = f.answer.slice(0, 100) + (f.answer.length > 100 ? '...' : '')
        }
        return {
          id: f.id,
          question: f.question,
          answer: snippet,
          category: f.category,
        }
      }),
      gallery: gallery.map((g) => ({
        id: g.id,
        url: g.url,
        caption: g.caption,
      })),
      videos: videos.map((v) => {
        // Build snippet from description if query matches
        let snippet = ''
        const descLower = v.description.toLowerCase()
        const qLower = q.toLowerCase()
        const matchIdx = descLower.indexOf(qLower)
        if (matchIdx >= 0) {
          const start = Math.max(0, matchIdx - 30)
          const end = Math.min(v.description.length, matchIdx + q.length + 60)
          snippet = (start > 0 ? '...' : '') + v.description.slice(start, end) + (end < v.description.length ? '...' : '')
        } else {
          snippet = v.description.slice(0, 80) + (v.description.length > 80 ? '...' : '')
        }
        return {
          id: v.id,
          title: v.title,
          description: snippet,
          platform: v.platform,
          thumbnail: v.thumbnail,
        }
      }),
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('Search API error:', msg)
    return NextResponse.json({ error: msg, products: [], faqs: [], gallery: [], videos: [] }, { status: 500 })
  }
}
