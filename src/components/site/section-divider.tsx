'use client'

import { motion } from 'framer-motion'

type DividerProps = {
  variant?: 'dots' | 'wave' | 'line'
  className?: string
}

export function SectionDivider({ variant = 'dots', className = '' }: DividerProps) {
  if (variant === 'wave') {
    return (
      <div className={`relative flex items-center justify-center py-2 ${className}`}>
        <svg
          className="w-full max-w-xs h-8 opacity-30"
          viewBox="0 0 200 30"
          fill="none"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M0 15 Q 25 0 50 15 T 100 15 T 150 15 T 200 15"
            stroke="var(--brand-primary)"
            strokeWidth="1.5"
            fill="none"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    )
  }

  if (variant === 'line') {
    return (
      <div className={`relative flex items-center justify-center py-2 ${className}`}>
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-[var(--brand-primary)]/40 to-transparent" />
      </div>
    )
  }

  // dots
  return (
    <div className={`relative flex items-center justify-center gap-2 py-2 ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
          className="h-1.5 w-1.5 rounded-full bg-[var(--brand-primary)]/50"
        />
      ))}
    </div>
  )
}
