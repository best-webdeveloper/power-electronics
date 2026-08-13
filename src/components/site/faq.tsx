'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, HelpCircle, Phone, MessageCircle } from 'lucide-react'
import { Reveal } from './reveal'

export type Faq = {
  id: string
  question: string
  answer: string
  category: string
  order: number
}

type FaqProps = {
  eyebrow: string
  title: string
  description: string
  items: Faq[]
  contactText: string
  phone1: string
}

export function Faq({ eyebrow, title, description, items, contactText, phone1 }: FaqProps) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null)

  // Group by category
  const categories = Array.from(new Set(items.map((f) => f.category)))
  const grouped = categories.map((cat) => ({
    category: cat,
    items: items.filter((f) => f.category === cat),
  }))

  return (
    <section id="faq" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-faq">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-cross opacity-30" />
        <div className="absolute top-1/3 left-1/4 h-72 w-72 rounded-full bg-[var(--sa-faq)]/20 blur-3xl orb-a" />
        <div className="absolute bottom-1/3 right-1/4 h-72 w-72 rounded-full bg-[var(--sb-faq)]/20 blur-3xl orb-b" />
      </div>

      <div className="max-w-4xl mx-auto">
        <Reveal className="text-center mb-14">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-faq)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-4 text-[var(--brand-fg)]/60 max-w-2xl mx-auto">{description}</p>
        </Reveal>

        <div className="space-y-8">
          {grouped.map((group, gi) => (
            <Reveal key={group.category} delay={0.05 * gi}>
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-8 w-1 rounded-full bg-[var(--brand-primary)]" />
                  <h3 className="text-lg font-semibold text-[var(--brand-fg)]">{group.category}</h3>
                  <span className="text-xs text-[var(--brand-fg)]/40">({group.items.length})</span>
                </div>
                <div className="space-y-3">
                  {group.items.map((faq) => {
                    const isOpen = open === faq.id
                    return (
                      <motion.div
                        key={faq.id}
                        layout
                        className={`glass rounded-2xl overflow-hidden transition-colors ${
                          isOpen ? 'ring-1 ring-[var(--brand-primary)]/30' : ''
                        }`}
                      >
                        <button
                          onClick={() => setOpen(isOpen ? null : faq.id)}
                          className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-white/5 transition-colors"
                        >
                          <span className="font-medium text-[var(--brand-fg)] text-sm sm:text-base">
                            {faq.question}
                          </span>
                          <div
                            className={`h-7 w-7 shrink-0 rounded-full flex items-center justify-center transition-colors ${
                              isOpen
                                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)]'
                                : 'bg-white/8 text-[var(--brand-fg)]/60'
                            }`}
                          >
                            {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </div>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 pb-5 text-sm text-[var(--brand-fg)]/65 leading-relaxed">
                                {faq.answer}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Contact CTA */}
        <Reveal className="mt-12" delay={0.2}>
          <div className="glass-strong rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-[var(--brand-primary)]/15 flex items-center justify-center shrink-0">
                <HelpCircle className="h-6 w-6 text-[var(--brand-primary)]" />
              </div>
              <div>
                <p className="text-[var(--brand-fg)]/80 text-sm">{contactText}</p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <a
                href={`tel:${phone1}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition"
              >
                <Phone className="h-3.5 w-3.5" /> {phone1}
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-1.5 rounded-full glass px-5 py-2.5 text-sm font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Message
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
