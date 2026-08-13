'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Phone, Mail, MapPin, Clock, Send, MessageCircle, Navigation } from 'lucide-react'
import { Reveal } from './reveal'
import { toast } from 'sonner'

type ContactProps = {
  eyebrow: string
  title: string
  description: string
  phone1: string
  phone2: string
  email: string
  telegram: string
  address: string
  mapsLink: string
  hoursWeek: string
  hoursSunday: string
}

export function Contact({
  eyebrow,
  title,
  description,
  phone1,
  phone2,
  email,
  telegram,
  address,
  mapsLink,
  hoursWeek,
  hoursSunday,
}: ContactProps) {
  const [form, setForm] = useState({ name: '', phone: '', message: '', product: '' })
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone) {
      toast.error('Please enter your name and phone number')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error()
      toast.success('Message sent! We will contact you soon.')
      setForm({ name: '', phone: '', message: '', product: '' })
    } catch {
      toast.error('Failed to send message. Please call us instead.')
    } finally {
      setLoading(false)
    }
  }

  const infoCards = [
    {
      icon: <Phone className="h-5 w-5" />,
      title: 'Phone',
      lines: [phone1, phone2],
      action: `tel:${phone1}`,
      actionLabel: 'Call now',
      angle: -135,
    },
    {
      icon: <Mail className="h-5 w-5" />,
      title: 'Email',
      lines: [email],
      action: `mailto:${email}`,
      actionLabel: 'Send email',
      angle: -45,
    },
    {
      icon: <MapPin className="h-5 w-5" />,
      title: 'Address',
      lines: [address],
      action: mapsLink,
      actionLabel: 'Open in Maps',
      angle: 135,
    },
    {
      icon: <Clock className="h-5 w-5" />,
      title: 'Business Hours',
      lines: [hoursWeek, hoursSunday],
      action: null,
      actionLabel: '',
      angle: 45,
    },
  ]

  return (
    <section id="contact" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-contact">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-topo opacity-40" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[700px] w-[700px] rounded-full spotlight-ring blur-3xl opacity-50" />
        <div className="absolute top-16 left-16 h-56 w-56 rounded-full bg-[var(--sa-contact)]/25 blur-3xl orb-a" />
        <div className="absolute bottom-16 right-16 h-60 w-60 rounded-full bg-[var(--sb-contact)]/25 blur-3xl orb-b" />
      </div>

      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-14">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-contact)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-4 text-[var(--brand-fg)]/60 max-w-2xl mx-auto">{description}</p>
        </Reveal>

        {/* Hub layout — no overlap */}
        <div className="relative">
          {/* Top row: Phone + Email (desktop only) */}
          <div className="hidden lg:grid grid-cols-2 gap-4 max-w-2xl mx-auto mb-6">
            {infoCards.slice(0, 2).map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * i, duration: 0.5 }}
              >
                <div className="glass rounded-2xl p-5 text-center">
                  <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--brand-primary)]/15 flex items-center justify-center text-[var(--brand-primary)] mb-3">
                    {c.icon}
                  </div>
                  <div className="text-sm font-semibold text-[var(--brand-fg)]">{c.title}</div>
                  <div className="mt-1.5 space-y-0.5">
                    {c.lines.map((l, j) => (
                      <div key={j} className="text-xs text-[var(--brand-fg)]/60 break-words">
                        {l}
                      </div>
                    ))}
                  </div>
                  {c.action && (
                    <a
                      href={c.action}
                      target={c.action.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 px-3 py-1.5 text-[11px] font-medium text-[var(--brand-primary)] transition"
                    >
                      {c.actionLabel}
                      {c.action.startsWith('http') && <Navigation className="h-3 w-3" />}
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Center form */}
          <div className="relative mx-auto max-w-md lg:max-w-lg">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="absolute -inset-3 rounded-3xl bg-[var(--brand-primary)]/15 blur-2xl" />
              <div className="relative glass-strong rounded-3xl p-6 sm:p-8 shadow-2xl">
                <div className="flex items-center gap-2 mb-5">
                  <div className="h-9 w-9 rounded-xl bg-[var(--brand-primary)] flex items-center justify-center">
                    <Send className="h-4 w-4 text-[var(--brand-primary-foreground,#0a0a0b)]" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-[var(--brand-fg)]">Send Message</div>
                    <div className="text-[11px] text-[var(--brand-fg)]/50">We reply within hours</div>
                  </div>
                </div>
                <form onSubmit={submit} className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-[var(--brand-fg)]/70 mb-1.5 block">
                      Your Name *
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--brand-fg)]/70 mb-1.5 block">
                      Phone Number *
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                      placeholder="09xx xxx xxx"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--brand-fg)]/70 mb-1.5 block">
                      Product Interest
                    </label>
                    <input
                      value={form.product}
                      onChange={(e) => setForm({ ...form, product: e.target.value })}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                      placeholder="e.g. Samsung Refrigerator"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[var(--brand-fg)]/70 mb-1.5 block">
                      Message
                    </label>
                    <textarea
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      rows={3}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50 resize-none"
                      placeholder="Tell us what you need..."
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition disabled:opacity-60 shadow-lg shadow-[var(--brand-primary)]/20"
                  >
                    {loading ? (
                      <>
                        <div className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>

          {/* Bottom row: Address + Hours (desktop only) */}
          <div className="hidden lg:grid grid-cols-2 gap-4 max-w-2xl mx-auto mt-6">
            {infoCards.slice(2).map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * (i + 2), duration: 0.5 }}
              >
                <div className="glass rounded-2xl p-5 text-center">
                  <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--brand-primary)]/15 flex items-center justify-center text-[var(--brand-primary)] mb-3">
                    {c.icon}
                  </div>
                  <div className="text-sm font-semibold text-[var(--brand-fg)]">{c.title}</div>
                  <div className="mt-1.5 space-y-0.5">
                    {c.lines.map((l, j) => (
                      <div key={j} className="text-xs text-[var(--brand-fg)]/60 break-words">
                        {l}
                      </div>
                    ))}
                  </div>
                  {c.action && (
                    <a
                      href={c.action}
                      target={c.action.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 px-3 py-1.5 text-[11px] font-medium text-[var(--brand-primary)] transition"
                    >
                      {c.actionLabel}
                      {c.action.startsWith('http') && <Navigation className="h-3 w-3" />}
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Info cards (mobile/tablet stacked) */}
          <div className="lg:hidden mt-8 grid sm:grid-cols-2 gap-4">
            {infoCards.map((c, i) => (
              <Reveal key={c.title} delay={0.05 * i}>
                <div className="glass rounded-2xl p-5 text-center">
                  <div className="mx-auto h-11 w-11 rounded-2xl bg-[var(--brand-primary)]/15 flex items-center justify-center text-[var(--brand-primary)] mb-3">
                    {c.icon}
                  </div>
                  <div className="text-sm font-semibold text-[var(--brand-fg)]">{c.title}</div>
                  <div className="mt-1.5 space-y-0.5">
                    {c.lines.map((l, j) => (
                      <div key={j} className="text-xs text-[var(--brand-fg)]/60 break-words">
                        {l}
                      </div>
                    ))}
                  </div>
                  {c.action && (
                    <a
                      href={c.action}
                      target={c.action.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/5 hover:bg-white/10 px-3 py-1.5 text-[11px] font-medium text-[var(--brand-primary)] transition"
                    >
                      {c.actionLabel}
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
