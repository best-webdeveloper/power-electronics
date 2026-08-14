'use client'

import { useState } from 'react'
import { Download, Loader2, CheckCircle2, Share, PlusSquare, Monitor, Smartphone } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { usePwaInstall } from '@/lib/pwa-install'
import { toast } from 'sonner'

type Props = {
  className?: string
  label?: string
  installedLabel?: string
  // When true, render as a compact icon-only button
  compact?: boolean
}

/**
 * Robust "Install App" button that ALWAYS works:
 *
 *  1. If the browser fired `beforeinstallprompt` (Chrome/Edge/Android),
 *     clicking triggers the native install prompt.
 *  2. If the app is already installed (running standalone), the button
 *     shows "App Installed" and is disabled.
 *  3. If on iOS Safari (no beforeinstallprompt support), a modal opens
 *     with step-by-step "Add to Home Screen" instructions.
 *  4. Otherwise (e.g. desktop Firefox, or prompt not yet fired), a
 *     modal opens with browser-specific install instructions.
 */
export function InstallAppButton({
  className = '',
  label = 'Install as App',
  installedLabel = 'App Installed',
  compact = false,
}: Props) {
  const { canInstall, installed, isIOS, isStandalone, promptInstall } = usePwaInstall()
  const [busy, setBusy] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  async function onClick() {
    if (installed || isStandalone) {
      toast.info('App is already installed on this device')
      return
    }
    setBusy(true)
    try {
      const result = await promptInstall()
      if (result === 'accepted') {
        toast.success('Installing Power Electronics app…')
      } else if (result === 'dismissed') {
        toast.message('Installation cancelled — you can install anytime from this button')
      } else if (result === 'already-installed') {
        toast.info('App is already installed on this device')
      } else if (result === 'ios') {
        setHelpOpen(true) // open iOS instructions modal
      } else {
        // unavailable — open generic instructions modal
        setHelpOpen(true)
      }
    } catch {
      toast.error('Could not start installation. See instructions below.')
      setHelpOpen(true)
    } finally {
      setBusy(false)
    }
  }

  const buttonLabel = installed || isStandalone ? installedLabel : canInstall ? 'Install Now' : label

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={busy || installed || isStandalone}
        aria-label="Install Power Electronics as an app"
        className={className}
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : installed || isStandalone ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        {!compact && <span className="ml-2">{buttonLabel}</span>}
      </button>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="bg-[var(--brand-card)] border-[var(--brd)] max-w-md">
          <DialogHeader>
            <DialogTitle className="brand-grad-text flex items-center gap-2">
              <Download className="h-5 w-5" /> Install Power Electronics App
            </DialogTitle>
            <DialogDescription className="text-[var(--brand-fg)]/60">
              {isIOS
                ? 'iOS does not support one-tap install. Follow these steps to add the app to your home screen.'
                : 'Your browser did not show the install prompt. Follow the steps below for your browser.'}
            </DialogDescription>
          </DialogHeader>

          {isIOS ? (
            <ol className="space-y-3 text-sm text-[var(--brand-fg)]/80">
              <li className="flex gap-3">
                <span className="shrink-0 h-6 w-6 rounded-full bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] flex items-center justify-center text-xs font-bold">1</span>
                <span className="flex items-start gap-2">
                  Tap the <Share className="h-4 w-4 inline text-[var(--brand-primary)]" /> <strong>Share</strong> button in Safari&apos;s bottom toolbar.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="shrink-0 h-6 w-6 rounded-full bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] flex items-center justify-center text-xs font-bold">2</span>
                <span className="flex items-start gap-2">
                  Scroll down and tap <PlusSquare className="h-4 w-4 inline text-[var(--brand-primary)]" /> <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="shrink-0 h-6 w-6 rounded-full bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] flex items-center justify-center text-xs font-bold">3</span>
                <span>Tap <strong>Add</strong> — the app icon will appear on your home screen.</span>
              </li>
            </ol>
          ) : (
            <div className="space-y-4 text-sm text-[var(--brand-fg)]/80">
              <div className="flex gap-3">
                <Smartphone className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-[var(--brand-fg)]">Android (Chrome)</div>
                  <div className="text-xs text-[var(--brand-fg)]/60">Tap the ⋮ menu → <strong>Install app</strong> / <strong>Add to Home screen</strong>.</div>
                </div>
              </div>
              <div className="flex gap-3">
                <Monitor className="h-5 w-5 text-[var(--brand-primary)] shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-[var(--brand-fg)]">Desktop (Chrome / Edge)</div>
                  <div className="text-xs text-[var(--brand-fg)]/60">Click the <strong>install icon</strong> (⊕) in the address bar, or use the ⋮ menu → <strong>Install Power Electronics</strong>.</div>
                </div>
              </div>
              <div className="rounded-lg bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 p-3 text-xs text-[var(--brand-fg)]/70">
                Tip: After installing, the app opens in its own window with no browser address bar — just like a native app.
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
