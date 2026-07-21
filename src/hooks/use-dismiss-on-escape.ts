'use client'

import { useEffect } from 'react'

/**
 * Calls `onClose` when the Escape key is pressed, only when `active` is truthy.
 * Use in modal/dialog components.
 */
export function useDismissOnEscape(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [active, onClose])
}
