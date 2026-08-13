'use client'

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowRight, MessageCircle, Sparkles, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import { useEffect } from 'react'

type HeroProps = {
  eyebrow: string
  title: string
  description: string
  buttonPrimary: string
  buttonSecondary: string
  heroImage: string
  exploreHref: string
  contactHref: string
  stats: { value: string; label: string }[]
  badge: string
  badge2: string
  imageSize?: number
  imageOffsetY?: number
}

export function Hero({
  eyebrow,
  title,
  description,
  buttonPrimary,
  buttonSecondary,
  heroImage,
  exploreHref,
  contactHref,
  stats,
  badge,
  badge2,
  imageSize,
  imageOffsetY,
}: HeroProps) {
  // Mouse parallax
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { damping: 30, stiffness: 150 })
  const sy = useSpring(my, { damping: 30, stiffness: 150 })
  const rotateX = useTransform(sy, [-0.5, 0.5], [6, -6])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-6, 6])
  const transX = useTransform(sx, [-0.5, 0.5], [-12, 12])
  const transY = useTransform(sy, [-0.5, 0.5], [-12, 12])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const x = e.clientX / window.innerWidth - 0.5
      const y = e.clientY / window.innerHeight - 0.5
      mx.set(x)
      my.set(y)
    }
    window.addEventListener('mousemove', handler)
    return () => window.removeEventListener('mousemove', handler)
  }, [mx, my])

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-visible pt-28 pb-10 px-4 sm:px-6 sec-bg-hero"
    >
      {/* Background ambient */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute inset-0 tex-dots opacity-30" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-[640px] w-[640px] rounded-full spotlight-ring blur-2xl" />
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-24 left-[12%] h-40 w-40 rounded-full bg-[var(--sa-hero)]/20 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 24, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-32 right-[10%] h-56 w-56 rounded-full bg-[var(--sb-hero)]/20 blur-3xl"
        />
        {/* curved line */}
        <svg
          className="absolute inset-0 w-full h-full opacity-30"
          viewBox="0 0 1200 800"
          fill="none"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M-100 500 Q 300 300 600 450 T 1300 380"
            stroke="url(#hg)"
            strokeWidth="1.5"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 3, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="hg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--brand-primary)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--brand-primary)" stopOpacity="0.6" />
              <stop offset="100%" stopColor="var(--brand-primary)" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
        {/* floating dots */}
        {[...Array(14)].map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-[var(--brand-primary)]/60"
            style={{
              top: `${(i * 37) % 90 + 5}%`,
              left: `${(i * 53) % 92 + 4}%`,
            }}
            animate={{ opacity: [0.2, 0.9, 0.2], scale: [1, 1.6, 1] }}
            transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.3 }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center overflow-x-hidden">
        {/* Text */}
        <div className="relative z-10 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 mb-6"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary)] animate-soft-pulse" />
            <span className="text-xs font-semibold tracking-[0.25em] text-[var(--brand-primary)]">
              {eyebrow}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight text-[var(--brand-fg)]"
          >
            {title.split(' ').slice(0, -1).join(' ')}{' '}
            <span className="brand-grad-text">{title.split(' ').slice(-1)}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-5 text-base sm:text-lg text-[var(--brand-fg)]/65 max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            {description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
          >
            <a
              href={exploreHref}
              className="btn-shine group inline-flex items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-7 py-3.5 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition shadow-xl shadow-[var(--brand-primary)]/25"
            >
              {buttonPrimary}
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href={contactHref}
              className="inline-flex items-center justify-center gap-2 rounded-full glass px-7 py-3.5 text-sm font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
            >
              <MessageCircle className="h-4 w-4" />
              {buttonSecondary}
            </a>
          </motion.div>
        </div>

        {/* Floating product stage — height adapts to image size, nothing gets clipped */}
        <div className="relative flex items-center justify-center min-h-[340px] sm:min-h-[440px] lg:min-h-[520px] py-8 w-full overflow-hidden">
          {/* spotlight rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="h-72 w-72 sm:h-96 sm:w-96 rounded-full border border-[var(--brand-primary)]/15 animate-orbit" />
            <div className="absolute h-52 w-52 sm:h-72 sm:w-72 rounded-full border border-[var(--brand-primary)]/10 animate-orbit-reverse" />
            <div className="absolute h-80 w-80 sm:h-[26rem] sm:w-[26rem] rounded-full spotlight-ring blur-2xl" />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10"
          >
            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ rotateX, rotateY, transformPerspective: 1000, marginTop: imageOffsetY ? `${imageOffsetY}rem` : undefined }}
              className="relative"
            >
              {/* Soft glow behind the image — NOT a frame, just a blurred light */}
              <div className="absolute inset-0 bg-[var(--brand-primary)]/15 blur-3xl pointer-events-none" />
              {/* Floating image — NO background, NO frame, NO borders, NO rounded corners */}
              {/* Uses object-contain so transparent PNGs show their full shape */}
              {/* Size is configurable from admin (imageSize in rem) */}
              {/* On mobile, capped to 85vw so it never overflows the screen */}
              <div
                className="relative"
                style={{
                  width: `min(${imageSize || 24}rem, 85vw)`,
                  height: `min(${imageSize || 24}rem, 85vw)`,
                }}
              >
                <Image
                  src={heroImage}
                  alt="Featured product"
                  fill
                  priority
                  sizes={`${(imageSize || 24) * 16}px`}
                  className="object-contain drop-shadow-2xl"
                />
              </div>

              {/* floating brand badges */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-5 left-0 sm:-left-10 glass rounded-full px-4 py-2 flex items-center gap-2 shadow-lg"
              >
                <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                <span className="text-xs font-medium text-[var(--brand-fg)]">{badge}</span>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-5 right-0 sm:-right-8 glass rounded-full px-4 py-2 flex items-center gap-2 shadow-lg"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                <span className="text-xs font-medium text-[var(--brand-fg)]">{badge2}</span>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Floating glass stats dock */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7 }}
        className="relative z-10 mt-12 lg:mt-16 w-full max-w-3xl"
      >
        <div className="glass-strong rounded-2xl px-6 py-5 sm:px-10 sm:py-6 flex items-center justify-around divide-x divide-white/10">
          {stats.map((s, i) => (
            <div key={i} className="flex-1 flex flex-col items-center text-center px-2">
              <div className="text-2xl sm:text-3xl font-bold brand-grad-text">{s.value}</div>
              <div className="mt-1 text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[var(--brand-fg)]/55">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Scroll to explore indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden lg:flex flex-col items-center gap-2"
      >
        <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--brand-fg)]/40">Scroll</span>
        <div className="relative h-10 w-6 rounded-full border border-[var(--brand-fg)]/20 flex items-start justify-center p-1.5">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary)]"
          />
        </div>
      </motion.div>
    </section>
  )
}
