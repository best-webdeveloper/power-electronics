'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie, X } from 'lucide-react'

export function CookieConsent() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('pe-cookie-consent')
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  const accept = () => {
    localStorage.setItem('pe-cookie-consent', 'accepted')
    setShow(false)
    // Track the visit now that consent is given
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: window.location.pathname,
        referrer: document.referrer,
      }),
    }).catch(() => {})
  }

  const decline = () => {
    localStorage.setItem('pe-cookie-consent', 'declined')
    setShow(false)
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-2xl"
        >
          <div className="glass-strong rounded-2xl shadow-2xl border border-[var(--brand-primary)]/20 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-[var(--brand-primary)]/15 flex items-center justify-center shrink-0">
                <Cookie className="h-5 w-5 text-[var(--brand-primary)]" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-[var(--brand-fg)]">We use cookies</h3>
                <p className="mt-1 text-xs text-[var(--brand-fg)]/60 leading-relaxed">
                  We use cookies to improve your experience, analyze site traffic, and remember your preferences (wishlist, theme, recently viewed). By continuing, you agree to our use of cookies.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={accept}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition"
                  >
                    Accept All
                  </button>
                  <button
                    onClick={decline}
                    className="inline-flex items-center gap-1.5 rounded-full glass px-4 py-2 text-xs font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
                  >
                    Decline
                  </button>
                </div>
              </div>
              <button
                onClick={decline}
                className="h-8 w-8 rounded-full glass flex items-center justify-center text-[var(--brand-fg)]/60 hover:bg-white/10 transition shrink-0"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
