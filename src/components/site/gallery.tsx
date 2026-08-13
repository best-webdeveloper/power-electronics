'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Maximize2, Grid3x3, ZoomIn } from 'lucide-react'
import Image from 'next/image'
import { Reveal } from './reveal'
import type { GalleryItem } from '@/lib/types'
import { useDismissOnEscape } from '@/hooks/use-dismiss-on-escape'

type GalleryProps = {
  eyebrow: string
  title: string
  description: string
  viewMoreLabel: string
  items: GalleryItem[]
}

export function Gallery({ eyebrow, title, description, viewMoreLabel, items }: GalleryProps) {
  const [index, setIndex] = useState(0)
  const [gridOpen, setGridOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState<number | null>(null)

  useDismissOnEscape(gridOpen, () => setGridOpen(false))
  useDismissOnEscape(fullscreen !== null, () => setFullscreen(null))

  if (!items.length) return null
  const list = items

  const next = () => setIndex((i) => (i + 1) % list.length)
  const prev = () => setIndex((i) => (i - 1 + list.length) % list.length)

  // Orbiting thumbnails: show up to 6 around center
  const orbitCount = Math.min(6, list.length - 1)
  const orbitItems = Array.from({ length: orbitCount }, (_, k) => (index + 1 + k) % list.length)

  return (
    <section id="gallery" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-gallery">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-grid opacity-25" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full spotlight-ring blur-3xl opacity-40" />
        <div className="absolute top-16 left-16 h-52 w-52 rounded-full bg-[var(--sa-gallery)]/25 blur-3xl orb-a" />
        <div className="absolute bottom-16 right-16 h-56 w-56 rounded-full bg-[var(--sb-gallery)]/25 blur-3xl orb-b" />
      </div>

      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-gallery)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-4 text-[var(--brand-fg)]/60 max-w-2xl mx-auto">{description}</p>
        </Reveal>

        {/* Orbit stage */}
        <div className="relative h-[440px] sm:h-[520px] flex items-center justify-center">
          {/* orbit rings */}
          <div className="absolute h-[380px] w-[380px] sm:h-[460px] sm:w-[460px] rounded-full border border-[var(--brand-primary)]/12 animate-orbit" />
          <div className="absolute h-[300px] w-[300px] sm:h-[360px] sm:w-[360px] rounded-full border border-[var(--brand-primary)]/8 animate-orbit-reverse" />

          {/* Center image */}
          <AnimatePresence mode="popLayout">
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.85, rotateY: 30 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.85, rotateY: -30 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="absolute -inset-5 rounded-3xl bg-[var(--brand-primary)]/20 blur-2xl" />
                <button
                  onClick={() => setFullscreen(index)}
                  className="relative block h-56 w-56 sm:h-72 sm:w-72 lg:h-80 lg:w-80 rounded-3xl overflow-hidden ring-2 ring-[var(--brand-primary)]/30 shadow-2xl shadow-black/60 group"
                >
                  <Image
                    src={list[index].url}
                    alt={list[index].caption}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 224px, 320px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60 group-hover:opacity-90 transition" />
                  <div className="absolute bottom-3 left-3 right-3 text-left">
                    <div className="text-xs font-medium text-white/90 line-clamp-2">{list[index].caption}</div>
                  </div>
                  <div className="absolute top-3 right-3 h-8 w-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Maximize2 className="h-4 w-4 text-white" />
                  </div>
                </button>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Orbiting thumbnails */}
          {orbitItems.map((oi, k) => {
            const angle = (k / orbitItems.length) * 360
            const radius = 200
            const rad = (angle * Math.PI) / 180
            const x = Math.cos(rad) * radius
            const y = Math.sin(rad) * radius
            return (
              <motion.button
                key={`${oi}-${k}`}
                onClick={() => setIndex(oi)}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, x, y }}
                transition={{ type: 'spring', damping: 22, stiffness: 180, delay: k * 0.05 }}
                whileHover={{ scale: 1.15, zIndex: 30 }}
                className="absolute z-10 h-16 w-16 sm:h-20 sm:w-20 rounded-2xl overflow-hidden ring-1 ring-white/15 shadow-xl"
                style={{ left: '50%', top: '50%', marginLeft: -32, marginTop: -32 }}
              >
                <Image src={list[oi].url} alt={list[oi].caption} fill className="object-cover" sizes="80px" />
                <div className="absolute inset-0 bg-black/30 hover:bg-black/0 transition" />
              </motion.button>
            )
          })}
        </div>

        {/* Controls */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            onClick={prev}
            className="h-11 w-11 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition"
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1.5">
            {list.slice(0, Math.min(list.length, 10)).map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === index ? 28 : 8,
                  background: i === index ? 'var(--brand-primary)' : 'rgba(255,255,255,0.2)',
                }}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="h-11 w-11 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition"
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <Reveal className="mt-10 text-center">
          <button
            onClick={() => setGridOpen(true)}
            className="inline-flex items-center gap-2 rounded-full glass-strong px-7 py-3.5 text-sm font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition shadow-lg"
          >
            <Grid3x3 className="h-4 w-4 text-[var(--brand-primary)]" />
            {viewMoreLabel}
          </button>
        </Reveal>
      </div>

      {/* Grid dialog */}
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
                <h3 className="text-lg font-bold text-[var(--brand-fg)]">Gallery</h3>
                <button
                  onClick={() => setGridOpen(false)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {list.map((g, i) => (
                    <button
                      key={g.id}
                      onClick={() => setFullscreen(i)}
                      className="group relative aspect-square rounded-2xl overflow-hidden ring-1 ring-white/10 hover:ring-[var(--brand-primary)]/50 transition"
                    >
                      <Image src={g.url} alt={g.caption} fill className="object-cover group-hover:scale-110 transition-transform duration-500" sizes="200px" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-3">
                        <div className="text-xs text-white line-clamp-2">{g.caption}</div>
                      </div>
                      <div className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/40 backdrop-blur flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <ZoomIn className="h-3.5 w-3.5 text-white" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen viewer */}
      <AnimatePresence>
        {fullscreen !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/95" onClick={() => setFullscreen(null)} />
            <button
              onClick={() => setFullscreen(null)}
              className="absolute top-5 right-5 z-10 h-11 w-11 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              <X className="h-6 w-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setFullscreen((f) => (f !== null ? (f - 1 + list.length) % list.length : null))
              }}
              className="absolute left-3 sm:left-8 z-10 h-12 w-12 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setFullscreen((f) => (f !== null ? (f + 1) % list.length : null))
              }}
              className="absolute right-3 sm:right-8 z-10 h-12 w-12 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
            <motion.div
              key={fullscreen}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="relative max-w-4xl max-h-[85vh] w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-[70vh] rounded-2xl overflow-hidden">
                <Image src={list[fullscreen].url} alt={list[fullscreen].caption} fill className="object-contain" sizes="100vw" />
              </div>
              <div className="mt-4 text-center text-sm text-white/70">{list[fullscreen].caption}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
