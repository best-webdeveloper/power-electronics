'use client'

import { motion } from 'framer-motion'
import { Reveal } from './reveal'

type BrandsProps = {
  eyebrow: string
  title: string
  description: string
  brands: string[]
}

export function Brands({ eyebrow, title, description, brands }: BrandsProps) {
  // Duplicate for seamless marquee
  const doubled = [...brands, ...brands]
  return (
    <section className="relative py-16 sm:py-20 px-4 sm:px-6 overflow-hidden border-y border-white/5 sec-bg-brands">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-diagonal opacity-40" />
        <div className="absolute top-0 left-1/4 h-40 w-40 rounded-full bg-[var(--sa-brands)]/25 blur-3xl orb-a" />
        <div className="absolute bottom-0 right-1/4 h-48 w-48 rounded-full bg-[var(--sb-brands)]/25 blur-3xl orb-b" />
      </div>
      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-10">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-brands)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-2 text-sm text-[var(--brand-fg)]/55 max-w-xl mx-auto">{description}</p>
        </Reveal>

        {/* Marquee */}
        <div className="relative overflow-hidden">
          {/* fade edges */}
          <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[var(--brand-bg)] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[var(--brand-bg)] to-transparent z-10 pointer-events-none" />
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            className="flex items-center gap-12 w-max"
          >
            {doubled.map((brand, i) => (
              <div
                key={i}
                className="flex items-center gap-3 shrink-0 group"
              >
                <div className="h-12 w-12 rounded-2xl glass flex items-center justify-center text-[var(--brand-primary)] group-hover:scale-110 transition-transform">
                  <span className="text-xl font-bold">{brand.charAt(0)}</span>
                </div>
                <span className="text-2xl font-bold tracking-tight text-[var(--brand-fg)]/70 group-hover:text-[var(--brand-fg)] transition-colors">
                  {brand}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
