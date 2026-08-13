'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Target, Award, Eye, Wrench, X } from 'lucide-react'
import Image from 'next/image'
import { Reveal } from './reveal'
import { useDismissOnEscape } from '@/hooks/use-dismiss-on-escape'

type AboutCard = {
  key: string
  title: string
  icon: React.ReactNode
  text: string
  angle: number // degrees
}

type AboutProps = {
  eyebrow: string
  title: string
  aboutImage: string
  story: string
  mission: string
  vision: string
  whyChoose: string
  experience: string
  values: string
}

export function About({
  eyebrow,
  title,
  aboutImage,
  story,
  mission,
  vision,
  whyChoose,
  experience,
  values,
}: AboutProps) {
  const cards: AboutCard[] = [
    { key: 'story', title: 'Company Story', icon: <BookOpen className="h-5 w-5" />, text: story, angle: -90 },
    { key: 'mission', title: 'Our Mission', icon: <Target className="h-5 w-5" />, text: mission, angle: -18 },
    { key: 'why', title: 'Why Choose Us', icon: <Award className="h-5 w-5" />, text: whyChoose, angle: 54 },
    { key: 'vision', title: 'Our Vision', icon: <Eye className="h-5 w-5" />, text: vision, angle: 126 },
    { key: 'experience', title: 'Experience', icon: <Wrench className="h-5 w-5" />, text: experience, angle: 198 },
  ]

  const [active, setActive] = useState<string | null>(null)
  const [userInteracted, setUserInteracted] = useState(false)
  useDismissOnEscape(!!active, () => setActive(null))

  const activeCard = cards.find((c) => c.key === active)

  // Auto-rotate through honeycomb sections on phone (stops when user taps one)
  const autoRotateRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (userInteracted) return
    // Only auto-rotate on phone screens
    const isPhone = window.innerWidth < 640
    if (!isPhone) return

    // Start with first card if nothing selected
    if (!active) {
      const timer = setTimeout(() => setActive(cards[0].key), 500)
      return () => clearTimeout(timer)
    }

    autoRotateRef.current = setInterval(() => {
      setActive((prev) => {
        const idx = cards.findIndex((c) => c.key === prev)
        const nextIdx = (idx + 1) % cards.length
        return cards[nextIdx].key
      })
    }, 4000)

    return () => {
      if (autoRotateRef.current) clearInterval(autoRotateRef.current)
    }
  }, [active, userInteracted])

  const handleHoneycombTap = (key: string) => {
    setUserInteracted(true)
    setActive(active === key ? null : key)
  }

  return (
    <section id="about" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-about">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-dots opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full spotlight-ring blur-3xl opacity-50" />
        <div className="absolute top-10 left-10 h-52 w-52 rounded-full bg-[var(--sa-about)]/20 blur-3xl orb-a" />
        <div className="absolute bottom-10 right-10 h-56 w-56 rounded-full bg-[var(--sb-about)]/20 blur-3xl orb-b" />
      </div>

      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-16">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-about)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
        </Reveal>

        {/* Orbit stage (desktop) */}
        <div className="relative hidden lg:block" style={{ height: 560 }}>
          {/* orbit rings */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[480px] w-[480px] rounded-full border border-[var(--brand-primary)]/10 animate-orbit" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[360px] w-[360px] rounded-full border border-[var(--brand-primary)]/8 animate-orbit-reverse" />

          {/* center image */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <div className="absolute -inset-4 rounded-full bg-[var(--brand-primary)]/20 blur-2xl" />
              <div className="relative h-44 w-44 rounded-full overflow-hidden ring-2 ring-[var(--brand-primary)]/30 shadow-2xl shadow-black/50">
                <Image src={aboutImage} alt="About Power Electronics" fill className="object-cover" sizes="176px" />
              </div>
            </motion.div>
          </div>

          {/* orbiting cards */}
          {cards.map((card, i) => {
            const radius = 230
            const rad = (card.angle * Math.PI) / 180
            const x = Math.cos(rad) * radius
            const y = Math.sin(rad) * radius
            const isActive = active === card.key
            return (
              <motion.button
                key={card.key}
                onClick={() => setActive(isActive ? null : card.key)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: 1,
                  x: [x, x + 6, x, x - 6, x],
                  y: [y, y - 4, y, y + 4, y],
                  scale: isActive ? 1.08 : 1,
                }}
                style={{ left: '50%', top: '50%', marginLeft: -110, marginTop: -44 }}
                transition={{
                  duration: 8 + i,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.1 * i,
                  opacity: { duration: 0.5, repeat: 0, delay: 0.1 * i },
                  scale: { duration: 0.5, repeat: 0, delay: 0.1 * i },
                }}
                className="absolute z-20 w-[220px] glass rounded-2xl p-4 text-left hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[var(--brand-primary)]/15 flex items-center justify-center text-[var(--brand-primary)]">
                    {card.icon}
                  </div>
                  <span className="font-semibold text-sm text-[var(--brand-fg)]">{card.title}</span>
                </div>
                <p className="mt-2 text-xs text-[var(--brand-fg)]/60 line-clamp-2">{card.text}</p>
              </motion.button>
            )
          })}
        </div>

        {/* Tablet stacked layout (sm to lg) — UNCHANGED */}
        <div className="hidden sm:grid lg:hidden grid-cols-2 gap-4">
          <div className="col-span-2 flex justify-center mb-2">
            <div className="relative h-40 w-40 rounded-full overflow-hidden ring-2 ring-[var(--brand-primary)]/30 shadow-xl">
              <Image src={aboutImage} alt="About" fill className="object-cover" sizes="160px" />
            </div>
          </div>
          {cards.map((card, i) => (
            <Reveal key={card.key} delay={0.05 * i}>
              <button
                onClick={() => setActive(card.key)}
                className="w-full text-left glass rounded-2xl p-5 hover:bg-white/10 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[var(--brand-primary)]/15 flex items-center justify-center text-[var(--brand-primary)]">
                    {card.icon}
                  </div>
                  <span className="font-semibold text-[var(--brand-fg)]">{card.title}</span>
                </div>
                <p className="mt-3 text-sm text-[var(--brand-fg)]/65 line-clamp-3">{card.text}</p>
              </button>
            </Reveal>
          ))}
        </div>

        {/* === PHONE-ONLY Honeycomb layout (below 640px) === */}
        <div className="sm:hidden">
          {/* Honeycomb grid with center image */}
          <div className="relative flex flex-col items-center gap-2 mb-5">
            {/* Top: Company Story */}
            <HoneycombHex
              card={cards[0]}
              isActive={active === cards[0].key}
              onClick={() => handleHoneycombTap(cards[0].key)}
            />

            {/* Row 2: Mission + Vision */}
            <div className="flex gap-3 -mt-1">
              <HoneycombHex
                card={cards[1]}
                isActive={active === cards[1].key}
                onClick={() => handleHoneycombTap(cards[1].key)}
              />
              <HoneycombHex
                card={cards[3]}
                isActive={active === cards[3].key}
                onClick={() => handleHoneycombTap(cards[3].key)}
              />
            </div>

            {/* Center: Appliance Image */}
            <div className="relative my-1">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative"
              >
                <div className="absolute -inset-3 rounded-full bg-[var(--brand-primary)]/20 blur-xl" />
                <div className="relative h-24 w-24 rounded-full overflow-hidden ring-2 ring-[var(--brand-primary)]/30 shadow-xl">
                  <Image src={aboutImage} alt="About Power Electronics" fill className="object-cover" sizes="96px" />
                </div>
              </motion.div>
            </div>

            {/* Row 3: Experience + Why Choose */}
            <div className="flex gap-3 -mt-1">
              <HoneycombHex
                card={cards[4]}
                isActive={active === cards[4].key}
                onClick={() => handleHoneycombTap(cards[4].key)}
              />
              <HoneycombHex
                card={cards[2]}
                isActive={active === cards[2].key}
                onClick={() => handleHoneycombTap(cards[2].key)}
              />
            </div>
          </div>

          {/* Content panel */}
          <div className="relative mt-2">
            <AnimatePresence mode="wait">
              {activeCard ? (
                <motion.div
                  key={activeCard.key}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-strong rounded-2xl p-5 border border-[var(--brand-primary)]/20"
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="h-9 w-9 rounded-xl bg-[var(--brand-primary)]/15 flex items-center justify-center text-[var(--brand-primary)] shrink-0">
                      {activeCard.icon}
                    </div>
                    <h3 className="text-base font-bold text-[var(--brand-fg)]">{activeCard.title}</h3>
                  </div>
                  <p className="text-sm text-[var(--brand-fg)]/75 leading-relaxed">{activeCard.text}</p>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-4"
                >
                  <p className="text-xs text-[var(--brand-fg)]/40">
                    ✦ Tap a section to view details ✦
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Expanded card modal — hidden on phone (phone uses inline honeycomb panel) */}
      <AnimatePresence>
        {activeCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="hidden sm:flex fixed inset-0 z-[70] items-center justify-center p-4"
            onClick={() => setActive(null)}
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative glass-strong rounded-3xl p-8 max-w-lg w-full shadow-2xl"
            >
              <button
                onClick={() => setActive(null)}
                className="absolute top-4 right-4 h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-2xl bg-[var(--brand-primary)]/15 flex items-center justify-center text-[var(--brand-primary)]">
                  {activeCard.icon}
                </div>
                <h3 className="text-2xl font-bold text-[var(--brand-fg)]">{activeCard.title}</h3>
              </div>
              <p className="text-[var(--brand-fg)]/75 leading-relaxed">{activeCard.text}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

// === Phone-only Honeycomb Hexagon Component ===
function HoneycombHex({
  card,
  isActive,
  onClick,
}: {
  card: AboutCard
  isActive: boolean
  onClick: () => void
}) {
  return (
    <motion.button
      onClick={onClick}
      animate={{
        y: [0, -5, 0],
        scale: isActive ? 1.08 : 1,
      }}
      transition={{
        y: { duration: 4 + Math.random() * 2, repeat: Infinity, ease: 'easeInOut' },
        scale: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
      }}
      whileTap={{ scale: isActive ? 1.05 : 0.95 }}
      className="relative shrink-0"
      style={{ touchAction: 'manipulation', width: '90px', height: '104px' }}
      aria-label={card.title}
    >
      {/* Glow ring when active */}
      {isActive && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1.2 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle, color-mix(in oklch, var(--brand-primary) 35%, transparent) 0%, transparent 65%)',
            filter: 'blur(10px)',
          }}
        />
      )}

      {/* Outer hexagon (border color when active) */}
      <div
        className="absolute inset-0"
        style={{
          background: isActive ? 'var(--brand-primary)' : 'color-mix(in oklch, var(--brand-fg) 12%, transparent)',
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }}
      />

      {/* Inner hexagon (content background) */}
      <div
        className="absolute flex flex-col items-center justify-center"
        style={{
          inset: '2px',
          background: isActive
            ? 'color-mix(in oklch, var(--brand-primary) 18%, var(--brand-card))'
            : 'color-mix(in oklch, var(--brand-card) 85%, transparent)',
          backdropFilter: 'blur(12px)',
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
        }}
      >
        {/* Icon */}
        <div className={isActive ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-primary)]/80'}>
          {card.icon}
        </div>
        {/* Title */}
        <span className={`text-[9px] font-semibold text-center leading-tight px-1 mt-0.5 ${
          isActive ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/80'
        }`}>
          {card.title === 'Company Story' ? 'Story' : card.title === 'Our Mission' ? 'Mission' : card.title === 'Our Vision' ? 'Vision' : card.title === 'Why Choose Us' ? 'Why Us' : card.title}
        </span>
      </div>

      {/* Active indicator dot */}
      {isActive && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[var(--brand-primary)] shadow-lg"
        />
      )}
    </motion.button>
  )
}
