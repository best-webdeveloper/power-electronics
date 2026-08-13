'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, ChevronLeft, ChevronRight, X, ExternalLink, Music, Instagram, Grid3x3 } from 'lucide-react'
import Image from 'next/image'
import { Reveal } from './reveal'
import type { Video } from '@/lib/types'
import { useDismissOnEscape } from '@/hooks/use-dismiss-on-escape'

type VideosProps = {
  eyebrow: string
  title: string
  description: string
  viewMoreLabel: string
  videos: Video[]
}

export function Videos({ eyebrow, title, description, viewMoreLabel, videos }: VideosProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [player, setPlayer] = useState<Video | null>(null)
  const [gridOpen, setGridOpen] = useState(false)

  useDismissOnEscape(gridOpen, () => setGridOpen(false))

  const list = videos
  const next = () => setIndex((i) => (i + 1) % list.length)
  const prev = () => setIndex((i) => (i - 1 + list.length) % list.length)

  useEffect(() => {
    if (paused || list.length <= 1) return
    const t = setInterval(next, 5000)
    return () => clearInterval(t)
  }, [paused, list.length, next])

  if (!list.length) return null

  // Compute siblings for the diagonal peek layout.
  // prevVideo peeks at TOP-LEFT, nextVideo peeks at BOTTOM-RIGHT.
  const prevIdx = (index - 1 + list.length) % list.length
  const nextIdx = (index + 1) % list.length
  const active = list[index]
  const prevVideo = list.length > 1 ? list[prevIdx] : null
  const nextVideo = list.length > 1 ? list[nextIdx] : null

  return (
    <section id="videos" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-videos">
      {/* Texture + animated orbs */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-dots opacity-30" />
        <div className="absolute top-10 left-10 h-64 w-64 rounded-full bg-[var(--sa-videos)]/20 blur-3xl orb-a" />
        <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-[var(--sb-videos)]/20 blur-3xl orb-b" />
      </div>

      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-videos)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-4 text-[var(--brand-fg)]/60 max-w-2xl mx-auto">{description}</p>
        </Reveal>

        {/* === Diagonal peek carousel === */}
        <div
          className="relative flex items-center justify-center min-h-[460px] sm:min-h-[540px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* PREVIOUS video — peeks at TOP-LEFT, smaller, tilted */}
          {prevVideo && (
            <motion.button
              key={`prev-${prevVideo.id}`}
              onClick={prev}
              initial={false}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: -8 }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="absolute z-20 left-[2%] sm:left-[8%] top-[6%] sm:top-[8%] cursor-pointer group"
              aria-label="Previous video"
            >
              <div className="relative h-[200px] w-[120px] sm:h-[260px] sm:w-[160px] rounded-2xl overflow-hidden ring-1 ring-white/15 shadow-2xl shadow-black/50 brightness-75 group-hover:brightness-100 transition">
                <Image src={prevVideo.thumbnail} alt={prevVideo.title} fill className="object-cover" sizes="160px" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-1.5 py-0.5 text-[8px] font-bold uppercase text-white">
                  {prevVideo.platform === 'instagram' ? <Instagram className="h-2.5 w-2.5" /> : <Music className="h-2.5 w-2.5" />}
                  Prev
                </div>
              </div>
              {/* diagonal connector arrow */}
              <div className="hidden sm:flex absolute -bottom-3 -right-3 h-8 w-8 rounded-full glass-strong items-center justify-center shadow-lg">
                <ChevronLeft className="h-4 w-4 text-[var(--brand-fg)]" />
              </div>
            </motion.button>
          )}

          {/* ACTIVE video — centered, large, full focus */}
          <motion.div
            key={`active-${active.id}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', damping: 24, stiffness: 200 }}
            className="relative z-30 cursor-pointer"
            onClick={() => setPlayer(active)}
          >
            {/* glow ring behind active */}
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-[var(--sa-videos)]/40 to-[var(--sb-videos)]/40 blur-2xl opacity-70" />
            <div className="relative h-[380px] w-[230px] sm:h-[480px] sm:w-[290px] rounded-[1.75rem] overflow-hidden ring-2 ring-[var(--sa-videos)]/40 shadow-2xl shadow-black/70">
              <Image src={active.thumbnail} alt={active.title} fill className="object-cover" sizes="290px" priority />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30" />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white">
                {active.platform === 'instagram' ? <Instagram className="h-3 w-3" /> : <Music className="h-3 w-3" />}
                {active.platform}
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  whileHover={{ scale: 1.12 }}
                  className="h-16 w-16 rounded-full bg-gradient-to-br from-[var(--sa-videos)] to-[var(--sb-videos)] flex items-center justify-center shadow-xl shadow-[var(--sa-videos)]/40"
                >
                  <Play className="h-7 w-7 text-white ml-0.5" fill="currentColor" />
                </motion.div>
              </div>
              <div className="absolute bottom-0 inset-x-0 p-5">
                <h3 className="text-base font-bold text-white leading-snug line-clamp-2">{active.title}</h3>
                <p className="mt-1.5 text-xs text-white/75 line-clamp-2">{active.description}</p>
              </div>
            </div>
          </motion.div>

          {/* NEXT video — peeks at BOTTOM-RIGHT, smaller, tilted opposite */}
          {nextVideo && (
            <motion.button
              key={`next-${nextVideo.id}`}
              onClick={next}
              initial={false}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 8 }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="absolute z-20 right-[2%] sm:right-[8%] bottom-[6%] sm:bottom-[8%] cursor-pointer group"
              aria-label="Next video"
            >
              <div className="relative h-[200px] w-[120px] sm:h-[260px] sm:w-[160px] rounded-2xl overflow-hidden ring-1 ring-white/15 shadow-2xl shadow-black/50 brightness-75 group-hover:brightness-100 transition">
                <Image src={nextVideo.thumbnail} alt={nextVideo.title} fill className="object-cover" sizes="160px" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-1.5 py-0.5 text-[8px] font-bold uppercase text-white">
                  {nextVideo.platform === 'instagram' ? <Instagram className="h-2.5 w-2.5" /> : <Music className="h-2.5 w-2.5" />}
                  Next
                </div>
              </div>
              {/* diagonal connector arrow */}
              <div className="hidden sm:flex absolute -top-3 -left-3 h-8 w-8 rounded-full glass-strong items-center justify-center shadow-lg">
                <ChevronRight className="h-4 w-4 text-[var(--brand-fg)]" />
              </div>
            </motion.button>
          )}

          {/* Big prev/next buttons (always accessible) */}
          <button
            onClick={prev}
            className="absolute left-1 sm:left-3 top-1/2 -translate-y-1/2 z-40 h-11 w-11 inline-flex items-center justify-center rounded-full glass-strong hover:bg-[var(--sa-videos)]/30 transition shadow-lg"
            aria-label="Previous video"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 z-40 h-11 w-11 inline-flex items-center justify-center rounded-full glass-strong hover:bg-[var(--sb-videos)]/30 transition shadow-lg"
            aria-label="Next video"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Dots */}
        <div className="mt-6 flex items-center justify-center gap-1.5">
          {list.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === index ? 32 : 8,
                background: i === index ? 'var(--sa-videos)' : 'color-mix(in oklch, var(--brand-fg) 22%, transparent)',
              }}
              aria-label={`Go to video ${i + 1}`}
            />
          ))}
        </div>

        <Reveal className="mt-10 text-center">
          <button
            onClick={() => setGridOpen(true)}
            className="inline-flex items-center gap-2 rounded-full glass-strong px-7 py-3.5 text-sm font-semibold text-[var(--brand-fg)] hover:bg-[var(--sa-videos)]/20 transition shadow-lg"
          >
            <Grid3x3 className="h-4 w-4" style={{ color: 'var(--sa-videos)' }} />
            {viewMoreLabel}
          </button>
        </Reveal>
      </div>

      {/* Player dialog */}
      <VideoPlayer video={player} onClose={() => setPlayer(null)} />

      {/* All videos grid */}
      <AnimatePresence>
        {gridOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setGridOpen(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative glass-strong rounded-3xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <div>
                  <h3 className="text-lg font-bold text-[var(--brand-fg)]">All Videos</h3>
                  <p className="text-xs text-[var(--brand-fg)]/50">{list.length} videos</p>
                </div>
                <button
                  onClick={() => setGridOpen(false)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {list.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => {
                        setGridOpen(false)
                        setPlayer(v)
                      }}
                      className="group text-left rounded-2xl overflow-hidden glass hover:bg-white/10 transition shadow-lg"
                    >
                      <div className="relative aspect-[9/14] overflow-hidden bg-black/30">
                        <Image src={v.thumbnail} alt={v.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="200px" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <div className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                          {v.platform === 'instagram' ? <Instagram className="h-2.5 w-2.5" /> : <Music className="h-2.5 w-2.5" />}
                          {v.platform}
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[var(--sa-videos)] to-[var(--sb-videos)] flex items-center justify-center">
                            <Play className="h-4 w-4 text-white ml-0.5" fill="currentColor" />
                          </div>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 p-2.5">
                          <div className="text-[11px] font-semibold text-white line-clamp-2 leading-snug">{v.title}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function VideoPlayer({ video, onClose }: { video: Video | null; onClose: () => void }) {
  useDismissOnEscape(!!video, onClose)
  return (
    <AnimatePresence>
      {video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
        >
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute -top-12 right-0 h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="rounded-3xl overflow-hidden ring-1 ring-white/10 shadow-2xl bg-black">
              <div className="relative aspect-[9/16] bg-black">
                <SocialEmbed video={video} />
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-[var(--brand-fg)]">{video.title}</div>
                <div className="text-xs text-[var(--brand-fg)]/50">{video.description}</div>
              </div>
              <a
                href={video.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs font-medium text-[var(--brand-fg)] hover:bg-white/10 transition"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function SocialEmbed({ video }: { video: Video }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(!video.link)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!video.link) return
    let cancelled = false
    const isTiktok = video.platform === 'tiktok'
    const scriptSrc = isTiktok
      ? 'https://www.tiktok.com/embed.js'
      : 'https://www.instagram.com/embed.js'

    const container = containerRef.current
    if (!container) return
    container.innerHTML = ''
    const bq = document.createElement('blockquote')
    bq.className = isTiktok ? 'tiktok-embed' : 'instagram-media'
    if (isTiktok) {
      bq.setAttribute('cite', video.link)
    } else {
      bq.setAttribute('data-instgrm-captioned', '')
      bq.setAttribute('data-instgrm-permalink', video.link)
    }
    bq.style.maxWidth = '100%'
    bq.style.minWidth = '280px'
    bq.style.width = '100%'
    bq.style.height = '100%'
    bq.style.margin = '0'
    bq.style.padding = '0'
    bq.style.border = '0'
    container.appendChild(bq)

    const checkRendered = () => {
      if (cancelled) return
      if (container.querySelector('iframe')) {
        setLoaded(true)
      }
    }

    const existing = document.querySelector(`script[src="${scriptSrc}"]`)
    const runScript = () => {
      if (cancelled) return
      try {
        if (isTiktok && (window as any).tiktokEmbed?.lib?.render) {
          ;(window as any).tiktokEmbed.lib.render()
        } else if (isTiktok && (window as any).tiktokEmbed?.load) {
          ;(window as any).tiktokEmbed.load()
        } else if (!isTiktok && (window as any).instgrm?.Embeds) {
          ;(window as any).instgrm.Embeds.process()
        }
        setTimeout(checkRendered, 800)
        setTimeout(checkRendered, 2000)
        setTimeout(checkRendered, 4000)
      } catch {
        /* ignore */
      }
    }
    if (existing) {
      runScript()
    } else {
      const s = document.createElement('script')
      s.src = scriptSrc
      s.async = true
      s.onload = () => setTimeout(runScript, 300)
      s.onerror = () => { if (!cancelled) setFailed(true) }
      document.body.appendChild(s)
    }
    const t = setTimeout(() => {
      if (cancelled) return
      if (!container.querySelector('iframe')) {
        setFailed(true)
      }
    }, 6000)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [video.link, video.platform])

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <Image
        src={video.thumbnail}
        alt={video.title}
        fill
        className={`object-cover transition-opacity duration-300 ${loaded ? 'opacity-0' : 'opacity-50'}`}
        sizes="400px"
      />
      {!loaded && !failed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-10 w-10 rounded-full border-2 border-white/30 border-t-[var(--sa-videos)] animate-spin" />
        </div>
      )}
      <div
        ref={containerRef}
        className={`relative z-10 w-full h-full flex items-center justify-center transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center z-20">
          <div className="text-lg font-bold text-white mb-2">{video.title}</div>
          <a
            href={video.link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--sa-videos)] to-[var(--sb-videos)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ExternalLink className="h-4 w-4" /> Watch on {video.platform}
          </a>
        </div>
      )}
    </div>
  )
}
