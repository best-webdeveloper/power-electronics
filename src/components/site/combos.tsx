'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Phone, Star, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { Reveal } from './reveal'
import { toast } from 'sonner'

type ComboItem = {
  name: string
  price: string
  items: string[]
  badge: string
  highlight: boolean
}

type CombosProps = {
  eyebrow: string
  title: string
  description: string
  combos: ComboItem[]
  phone1: string
}

export function Combos({ eyebrow, title, description, combos, phone1 }: CombosProps) {
  if (!combos.length) return null

  return (
    <section id="combos" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-combos">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-waves opacity-50" />
        <div className="absolute top-1/4 right-1/3 h-72 w-72 rounded-full bg-[var(--sa-combos)]/25 blur-3xl orb-a" />
        <div className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-[var(--sb-combos)]/25 blur-3xl orb-b" />
      </div>

      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-14">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-combos)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-4 text-[var(--brand-fg)]/60 max-w-2xl mx-auto">{description}</p>
        </Reveal>

        {/* Desktop/Tablet: grid layout (unchanged) */}
        <div className="hidden sm:grid md:grid-cols-3 gap-6">
          {combos.map((combo, i) => (
            <Reveal key={combo.name} delay={0.1 * i}>
              <ComboCard combo={combo} phone1={phone1} />
            </Reveal>
          ))}
        </div>

        {/* Phone: horizontal sliding carousel */}
        <div className="sm:hidden">
          <ComboCarousel combos={combos} phone1={phone1} />
        </div>

        <Reveal className="mt-10 text-center" delay={0.3}>
          <p className="text-xs text-[var(--brand-fg)]/45">
            Prices may vary based on current stock and model availability. Call for the latest pricing.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

// === Desktop/Tablet card ===
function ComboCard({ combo, phone1 }: { combo: ComboItem; phone1: string }) {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      className={`relative h-full rounded-3xl overflow-hidden ${
        combo.highlight
          ? 'glass-strong ring-2 ring-[var(--brand-primary)]/50 brand-glow'
          : 'glass ring-1 ring-white/10'
      }`}
    >
      {combo.highlight && (
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--brand-primary)]/[0.08] to-transparent pointer-events-none" />
      )}
      <div className="absolute top-0 right-0 z-10">
        <div
          className={`rounded-bl-2xl px-4 py-2 text-[10px] font-bold uppercase tracking-wider ${
            combo.highlight
              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)]'
              : 'bg-white/10 text-[var(--brand-fg)]'
          }`}
        >
          {combo.badge}
        </div>
      </div>
      <div className="relative p-7 flex flex-col h-full">
        <h3 className="text-xl font-bold text-[var(--brand-fg)] pr-20">{combo.name}</h3>
        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-3xl font-bold brand-grad-text">{combo.price}</span>
        </div>
        <div className="my-5 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="flex-1 space-y-3">
          {combo.items.map((item, j) => (
            <div key={j} className="flex items-start gap-2.5">
              <div
                className={`mt-0.5 h-5 w-5 rounded-full flex items-center justify-center shrink-0 ${
                  combo.highlight
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)]'
                    : 'bg-white/8 text-[var(--brand-primary)]'
                }`}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </div>
              <span className="text-sm text-[var(--brand-fg)]/75">{item}</span>
            </div>
          ))}
        </div>
        <a
          href={`tel:${phone1}`}
          onClick={() => toast.success(`Calling ${phone1} to order...`)}
          className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${
            combo.highlight
              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 shadow-lg shadow-[var(--brand-primary)]/25'
              : 'glass text-[var(--brand-fg)] hover:bg-white/10'
          }`}
        >
          <Phone className="h-4 w-4" />
          Call to Order
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </motion.div>
  )
}

// === Phone-only carousel ===
function ComboCarousel({ combos, phone1 }: { combos: ComboItem[]; phone1: string }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef(0)

  const next = () => setIndex((i) => (i + 1) % combos.length)
  const prev = () => setIndex((i) => (i - 1 + combos.length) % combos.length)

  // Auto-advance
  useEffect(() => {
    if (paused) return
    const t = setInterval(next, 4000)
    return () => clearInterval(t)
  }, [paused, combos.length])

  // Touch swipe
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 40) {
      if (dx < 0) next()
      else prev()
    }
  }

  return (
    <div className="relative">
      {/* Carousel viewport */}
      <div
        className="relative overflow-hidden rounded-3xl"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <motion.div
          className="flex"
          animate={{ x: `-${index * 100}%` }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        >
          {combos.map((combo, i) => (
            <div key={combo.name} className="w-full shrink-0 px-1">
              <ComboCard combo={combo} phone1={phone1} />
            </div>
          ))}
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mt-5">
        <button
          onClick={prev}
          className="h-10 w-10 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition"
          aria-label="Previous"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Dots */}
        <div className="flex items-center gap-1.5">
          {combos.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: i === index ? 28 : 8,
                background: i === index ? 'var(--brand-primary)' : 'rgba(255,255,255,0.2)',
              }}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={next}
          className="h-10 w-10 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition"
          aria-label="Next"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
