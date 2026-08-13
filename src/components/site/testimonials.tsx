'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react'
import { Reveal } from './reveal'

export type Testimonial = {
  id: string
  name: string
  role: string
  message: string
  rating: number
  avatar: string
  order: number
}

type TestimonialsProps = {
  eyebrow: string
  title: string
  description: string
  items: Testimonial[]
}

export function Testimonials({ eyebrow, title, description, items }: TestimonialsProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const next = useCallback(() => setIndex((i) => (i + 1) % items.length), [items.length])
  const prev = useCallback(() => setIndex((i) => (i - 1 + items.length) % items.length), [items.length])

  useEffect(() => {
    if (paused || items.length <= 1) return
    const t = setInterval(next, 6000)
    return () => clearInterval(t)
  }, [paused, next, items.length])

  if (!items.length) return null
  const current = items[index]

  return (
    <section id="testimonials" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-testimonials">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-dots opacity-25" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full spotlight-ring blur-3xl opacity-40" />
        <div className="absolute top-16 left-10 h-52 w-52 rounded-full bg-[var(--sa-testimonials)]/25 blur-3xl orb-a" />
        <div className="absolute bottom-16 right-10 h-56 w-56 rounded-full bg-[var(--sb-testimonials)]/25 blur-3xl orb-b" />
      </div>

      <div className="max-w-4xl mx-auto">
        <Reveal className="text-center mb-14">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-testimonials)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-4 text-[var(--brand-fg)]/60 max-w-2xl mx-auto">{description}</p>
        </Reveal>

        <Reveal>
          <div
            className="relative"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Large quote mark */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-0">
              <Quote className="h-16 w-16 text-[var(--brand-primary)]/20" fill="currentColor" />
            </div>

            <div className="relative glass-strong rounded-3xl p-8 sm:p-12 min-h-[280px] flex flex-col items-center text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col items-center"
                >
                  {/* Stars */}
                  <div className="flex gap-1 mb-5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < current.rating
                            ? 'text-[var(--brand-primary)]'
                            : 'text-[var(--brand-fg)]/20'
                        }`}
                        fill="currentColor"
                      />
                    ))}
                  </div>

                  {/* Message */}
                  <p className="text-lg sm:text-xl text-[var(--brand-fg)]/85 leading-relaxed max-w-2xl font-medium">
                    "{current.message}"
                  </p>

                  {/* Author */}
                  <div className="mt-7 flex items-center gap-3">
                    {current.avatar ? (
                      <img
                        src={current.avatar}
                        alt={current.name}
                        className="h-12 w-12 rounded-full object-cover ring-2 ring-[var(--brand-primary)]/30"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-sm font-bold text-[var(--brand-primary-foreground,#0a0a0b)] ring-2 ring-[var(--brand-primary)]/30">
                        {current.name.charAt(0)}
                      </div>
                    )}
                    <div className="text-left">
                      <div className="font-semibold text-[var(--brand-fg)]">{current.name}</div>
                      {current.role && (
                        <div className="text-xs text-[var(--brand-primary)]">{current.role}</div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Controls */}
            {items.length > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-5 h-11 w-11 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition z-10"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={next}
                  className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-5 h-11 w-11 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition z-10"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </Reveal>

        {/* Dots */}
        {items.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-1.5">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === index ? 28 : 8,
                  background: i === index ? 'var(--brand-primary)' : 'rgba(255,255,255,0.2)',
                }}
                aria-label={`Go to testimonial ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
