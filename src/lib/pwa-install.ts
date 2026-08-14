'use client'

/**
 * Global, singleton PWA install manager.
 *
 * Why a singleton hook instead of just useState in the footer:
 *   - The `beforeinstallprompt` event fires ONCE per page session and
 *     can fire before the footer mounts (or before the user scrolls to
 *     it). If we only listen inside the footer component, we can miss
 *     the event and the install button appears dead.
 *   - This module attaches the listener at module load (i.e. as soon
 *     as the bundle runs) and caches the deferred prompt. Any
 *     component can then call `usePwaInstall()` to read the current
 *     state and trigger the install.
 */

import { useEffect, useState } from 'react'

// Module-level singleton — survives re-renders and component unmounts.
let deferredPrompt: any = null
let listeners: Array<() => void> = []
let installed = false
let booted = false

export type PwaInstallState = {
  canInstall: boolean // `beforeinstallprompt` fired and we have a prompt
  installed: boolean // app is running standalone (already installed)
  isIOS: boolean // iOS Safari (no beforeinstallprompt support)
  isStandalone: boolean // running in standalone (installed) mode
}

function getState(): PwaInstallState {
  if (typeof window === 'undefined') {
    return { canInstall: false, installed: false, isIOS: false, isStandalone: false }
  }
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    // iOS Safari standalone flag
    (window.navigator as any).standalone === true
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream
  return {
    canInstall: !!deferredPrompt,
    installed: isStandalone || installed,
    isIOS,
    isStandalone,
  }
}

function notify() {
  for (const l of listeners) l()
}

function boot() {
  if (booted || typeof window === 'undefined') return
  booted = true

  // Capture the install prompt as soon as it's available — even before
  // any component mounts. This is the key fix: previously the listener
  // was attached inside the footer, so if the event fired before the
  // footer mounted (or between re-renders), it was lost.
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    // Prevent the mini-infobar from appearing on mobile (we use our own button)
    e.preventDefault()
    deferredPrompt = e
    notify()
  })

  window.addEventListener('appinstalled', () => {
    installed = true
    deferredPrompt = null
    notify()
  })

  // Also listen for display-mode changes (e.g. user launches from home screen)
  window.matchMedia?.('(display-mode: standalone)')?.addEventListener?.('change', () => {
    notify()
  })
}

// Boot immediately on the client (module load)
if (typeof window !== 'undefined') {
  boot()
}

export function usePwaInstall(): PwaInstallState & {
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable' | 'ios' | 'already-installed'>
} {
  // Use lazy initializer so we read the current singleton state on mount
  // without triggering a synchronous setState-in-effect lint warning.
  const [state, setState] = useState<PwaInstallState>(() => getState())

  useEffect(() => {
    // Sync from singleton whenever it changes (or on first mount).
    const l = () => setState(getState())
    l() // initial sync (safe inside effect via the listener pattern)
    listeners.push(l)
    return () => {
      listeners = listeners.filter((x) => x !== l)
    }
  }, [])

  async function promptInstall(): Promise<
    'accepted' | 'dismissed' | 'unavailable' | 'ios' | 'already-installed'
  > {
    const current = getState()
    if (current.isStandalone || installed) return 'already-installed'

    // iOS never fires beforeinstallprompt — the user must use the
    // Safari share menu → "Add to Home Screen".
    if (current.isIOS && !deferredPrompt) return 'ios'

    if (!deferredPrompt) return 'unavailable'

    try {
      deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      const outcome: 'accepted' | 'dismissed' = choice?.outcome || 'dismissed'
      // The prompt can only be used once — clear it so the button
      // doesn't try to re-use a stale reference.
      deferredPrompt = null
      notify()
      return outcome
    } catch {
      deferredPrompt = null
      notify()
      return 'unavailable'
    }
  }

  return { ...state, promptInstall }
}
