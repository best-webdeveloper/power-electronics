'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, Phone, Send, MapPin, Facebook, Instagram, Music, Shield, Truck, Award, Headphones } from 'lucide-react'
import { toast } from 'sonner'

type FooterProps = {
  brandName: string
  tagline: string
  copyright: string
  installText: string
  logo: string
  phone1: string
  phone2: string
  telegram: string
  address: string
  mapsLink: string
  social: { tiktok: string; instagram: string; facebook: string }
  links: { label: string; href: string }[]
}

export function SiteFooter({
  brandName,
  tagline,
  copyright,
  installText,
  logo,
  phone1,
  phone2,
  telegram,
  address,
  mapsLink,
  social,
  links,
}: FooterProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [installable, setInstallable] = useState(false)
  const [installed, setInstalled] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setInstallable(true)
    }
    const installedHandler = () => {
      setInstalled(true)
      setInstallable(false)
      setDeferredPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', installedHandler)
    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', installedHandler)
    }
  }, [])

  const handleInstall = async () => {
    if (installed) {
      toast.info('App is already installed on this device')
      return
    }
    if (deferredPrompt) {
      // Trigger the native PWA install prompt
      deferredPrompt.prompt()
      try {
        const { outcome } = await deferredPrompt.userChoice
        if (outcome === 'accepted') {
          toast.success('Installing Power Electronics app…')
        } else {
          toast.message('Installation cancelled')
        }
      } catch {
        // ignore
      }
      setDeferredPrompt(null)
      setInstallable(false)
    } else {
      toast.info('To install as an app: open your browser menu and choose "Add to Home Screen" or "Install app".')
    }
  }

  return (
    <footer className="relative mt-auto px-4 sm:px-6 pb-6 pt-10 sec-bg-footer">
      {/* Texture + animated orbs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 tex-diagonal opacity-25" />
        <div className="absolute top-0 left-1/4 h-48 w-48 rounded-full bg-[var(--sa-footer)]/20 blur-3xl orb-a" />
        <div className="absolute bottom-0 right-1/4 h-56 w-56 rounded-full bg-[var(--sb-footer)]/20 blur-3xl orb-b" />
      </div>
      {/* PWA raised platform */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto mb-6"
      >
        <div className="relative">
          <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[var(--brand-primary)]/20 via-[var(--brand-accent)]/10 to-[var(--brand-primary)]/20 blur-xl" />
          <div className="relative glass-strong rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xl">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="h-12 w-12 rounded-2xl bg-[var(--brand-primary)] flex items-center justify-center shrink-0">
                <Download className="h-6 w-6 text-[var(--brand-primary-foreground,#0a0a0b)]" />
              </div>
              <div>
                <div className="text-base font-bold text-[var(--brand-fg)]">Install Power Electronics App</div>
                <div className="text-xs text-[var(--brand-fg)]/55 max-w-md">{installText}</div>
              </div>
            </div>
            <button
              onClick={handleInstall}
              disabled={installed}
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[var(--brand-primary)] px-6 py-3 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition shadow-lg shadow-[var(--brand-primary)]/25 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Download className="h-4 w-4" />
              {installed ? 'App Installed' : installable ? 'Install Now' : 'Install as App'}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Floating dock */}
      <div className="max-w-5xl mx-auto">
        <div className="glass-strong rounded-3xl overflow-hidden shadow-2xl">
          {/* Top: brand + links */}
          <div className="grid md:grid-cols-4 gap-8 p-8 sm:p-10">
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <img src={logo} alt={brandName} className="h-12 w-12 rounded-full object-cover ring-1 ring-white/10" />
                <div>
                  <div className="text-base font-bold text-[var(--brand-fg)]">{brandName}</div>
                  <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--brand-primary)]">{tagline}</div>
                </div>
              </div>
              <p className="text-xs text-[var(--brand-fg)]/55 leading-relaxed">
                Modernizing Ethiopian homes and businesses with quality appliances from Samsung, LG, Hisense and more.
              </p>
              {/* trust badges */}
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  { icon: <Award className="h-3 w-3" />, label: '1-Yr Warranty' },
                  { icon: <Truck className="h-3 w-3" />, label: 'Delivery' },
                  { icon: <Headphones className="h-3 w-3" />, label: '24/7 Support' },
                  { icon: <Shield className="h-3 w-3" />, label: 'Authentic' },
                ].map((b) => (
                  <span
                    key={b.label}
                    className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[10px] font-medium text-[var(--brand-fg)]/70"
                  >
                    {b.icon}
                    {b.label}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)] mb-4">
                Quick Links
              </div>
              <ul className="space-y-2.5">
                {links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-sm text-[var(--brand-fg)]/65 hover:text-[var(--brand-fg)] transition"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)] mb-4">
                Contact
              </div>
              <ul className="space-y-3 text-sm text-[var(--brand-fg)]/65">
                <li className="flex items-start gap-2">
                  <Phone className="h-4 w-4 mt-0.5 text-[var(--brand-primary)] shrink-0" />
                  <div>
                    <a href={`tel:${phone1}`} className="block hover:text-[var(--brand-fg)] transition">{phone1}</a>
                    <a href={`tel:${phone2}`} className="block hover:text-[var(--brand-fg)] transition">{phone2}</a>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <Send className="h-4 w-4 mt-0.5 text-[var(--brand-primary)] shrink-0" />
                  <a href={telegram} target="_blank" rel="noreferrer" className="hover:text-[var(--brand-fg)] transition">
                    Message on Telegram
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 text-[var(--brand-primary)] shrink-0" />
                  <a href={mapsLink} target="_blank" rel="noreferrer" className="hover:text-[var(--brand-fg)] transition">
                    {address}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)] mb-4">
                Follow Us
              </div>
              <div className="flex gap-2">
                <a
                  href={social.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-xl glass hover:bg-[var(--brand-primary)] hover:text-[var(--brand-primary-foreground,#0a0a0b)] transition group"
                  aria-label="TikTok"
                >
                  <Music className="h-4 w-4" />
                </a>
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-xl glass hover:bg-[var(--brand-primary)] hover:text-[var(--brand-primary-foreground,#0a0a0b)] transition group"
                  aria-label="Instagram"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-xl glass hover:bg-[var(--brand-primary)] hover:text-[var(--brand-primary-foreground,#0a0a0b)] transition group"
                  aria-label="Facebook"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              </div>
              <div className="mt-4 text-[11px] text-[var(--brand-fg)]/50">
                <div className="font-medium text-[var(--brand-fg)]/70">TikTok</div>
                <a href={social.tiktok} target="_blank" rel="noreferrer" className="hover:text-[var(--brand-primary)] transition break-all">
                  @power.electronics1
                </a>
                <div className="font-medium text-[var(--brand-fg)]/70 mt-1">Instagram</div>
                <a href={social.instagram} target="_blank" rel="noreferrer" className="hover:text-[var(--brand-primary)] transition break-all">
                  @powerelectronics2026
                </a>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-white/10 px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <a href="/admin" className="text-xs text-[var(--brand-fg)]/50 hover:text-[var(--brand-fg)]/70 transition cursor-default select-none">
              {copyright}
            </a>
            <div className="text-xs text-[var(--brand-fg)]/40">
              Designed with care · Premium Electronics Experience
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
