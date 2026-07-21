'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Phone } from 'lucide-react'
import { cn } from '@/lib/utils'
import { GlobalSearch } from './global-search'
import { ThemeToggle } from './theme-toggle'

type NavProps = {
  brandName: string
  logo: string
  phone1: string
  links: { label: string; href: string }[]
}

export function SiteNav({ brandName, logo, phone1, links }: NavProps) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Track active section for nav highlight
  useEffect(() => {
    const sectionIds = links.map((l) => l.href.replace('#', ''))
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-40% 0px -55% 0px' }
    )
    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [links])

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4"
      >
        <div
          className={cn(
            'mx-auto max-w-6xl flex items-center justify-between rounded-2xl px-4 sm:px-6 py-3 transition-all duration-500',
            scrolled ? 'glass-strong shadow-2xl shadow-black/40' : 'bg-transparent'
          )}
        >
          <a href="#home" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[var(--brand-primary)] opacity-20 blur-md group-hover:opacity-40 transition" />
              <img
                src={logo}
                alt={brandName}
                className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover ring-1 ring-white/10"
              />
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="text-sm font-semibold tracking-wide text-[var(--brand-fg)]">
                {brandName}
              </div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--brand-primary)]">
                Premium Electronics
              </div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => {
              const sectionId = l.href.replace('#', '')
              const isActive = activeSection === sectionId
              return (
                <a
                  key={l.label}
                  href={l.href}
                  className={cn(
                    'relative px-4 py-2 text-sm font-medium transition-colors rounded-lg',
                    isActive
                      ? 'text-[var(--brand-primary)]'
                      : 'text-[var(--brand-fg)]/70 hover:text-[var(--brand-fg)] hover:bg-white/5'
                  )}
                >
                  {l.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[var(--brand-primary)]"
                      transition={{ type: 'spring', damping: 24, stiffness: 300 }}
                    />
                  )}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <GlobalSearch />
            <ThemeToggle />
            <a
              href={`tel:${phone1}`}
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition shadow-lg shadow-[var(--brand-primary)]/20"
            >
              <Phone className="h-3.5 w-3.5" />
              Call
            </a>
            <button
              onClick={() => setOpen(true)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg glass text-[var(--brand-fg)]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] md:hidden"
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="absolute right-0 top-0 h-full w-72 glass-strong p-6 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between mb-4">
                <img src={logo} alt={brandName} className="h-10 w-10 rounded-full object-cover" />
                <button
                  onClick={() => setOpen(false)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white/5"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="px-4 py-3 rounded-xl text-base font-medium text-[var(--brand-fg)]/80 hover:bg-white/5 hover:text-[var(--brand-fg)] transition"
                >
                  {l.label}
                </a>
              ))}
              <a
                href={`tel:${phone1}`}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)]"
              >
                <Phone className="h-4 w-4" /> {phone1}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
