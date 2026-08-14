'use client'

import { useEffect } from 'react'

/**
 * Registers the service worker so the app is installable as a PWA.
 *
 * IMPORTANT: We register the SW in ALL environments (dev + production).
 * The previous version only registered it in production, which meant
 * `beforeinstallprompt` never fired in dev/preview and the install
 * button appeared dead. PWA installability REQUIRES an active service
 * worker, so we always register it (with error logging in dev only).
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator)) return

    const register = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          // Check for updates every 10 minutes
          setInterval(() => reg.update().catch(() => {}), 10 * 60 * 1000)
        })
        .catch((err) => {
          // SW registration failed — log in dev only
          if (process.env.NODE_ENV !== 'production') {
            console.warn('[PWA] SW registration failed:', err?.message || err)
          }
        })
    }

    // Register on first paint (after load to avoid blocking)
    if (document.readyState === 'complete') {
      register()
    } else {
      window.addEventListener('load', register, { once: true })
    }

    // Listen for SW updates and notify the page
    const onControllerChange = () => {
      window.dispatchEvent(new CustomEvent('sw-updated'))
    }
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)

    return () => {
      window.removeEventListener('load', register)
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
    }
  }, [])

  return null
}
