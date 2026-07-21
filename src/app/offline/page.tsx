'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { WifiOff, RefreshCw, Phone, MapPin } from 'lucide-react'

export default function OfflinePage() {
  useEffect(() => {
    // Check if we're back online
    const handler = () => {
      if (navigator.onLine) window.location.href = '/'
    }
    window.addEventListener('online', handler)
    return () => window.removeEventListener('online', handler)
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[var(--brand-bg)]">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full spotlight-ring blur-3xl opacity-40" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative glass-strong rounded-3xl p-8 sm:p-12 max-w-md w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring' }}
          className="mx-auto h-20 w-20 rounded-3xl bg-[var(--brand-primary)]/15 flex items-center justify-center mb-6 brand-glow"
        >
          <WifiOff className="h-10 w-10 text-[var(--brand-primary)]" />
        </motion.div>

        <h1 className="text-2xl font-bold brand-grad-text mb-2">You're Offline</h1>
        <p className="text-sm text-[var(--brand-fg)]/60 mb-6">
          It looks like you've lost your internet connection. Don't worry — you can still reach us by phone or visit our showroom.
        </p>

        <div className="space-y-3 mb-6">
          <a
            href="tel:0939399090"
            className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition"
          >
            <Phone className="h-4 w-4" />
            Call 0939399090
          </a>
          <a
            href="tel:0962621313"
            className="flex items-center justify-center gap-2 rounded-2xl glass px-5 py-3 text-sm font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
          >
            <Phone className="h-4 w-4" />
            Call 0962621313
          </a>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 text-xs text-[var(--brand-primary)] hover:underline"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>

        <div className="mt-6 pt-6 border-t border-white/10 flex items-center justify-center gap-2 text-xs text-[var(--brand-fg)]/40">
          <MapPin className="h-3 w-3" />
          Main gate of Anwar Mosque, Merkato, Addis Ababa
        </div>
      </motion.div>
    </div>
  )
}
