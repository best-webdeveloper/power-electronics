'use client'

import { useEffect } from 'react'

export function VisitTracker() {
  useEffect(() => {
    // Only track if user has accepted cookies
    const consent = localStorage.getItem('pe-cookie-consent')
    if (consent !== 'accepted') return

    // Fire-and-forget visit tracking
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        path: window.location.pathname,
        referrer: document.referrer,
      }),
    }).catch(() => {})
  }, [])
  return null
}
