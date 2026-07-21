'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Send, CheckCircle2, Loader2, Gift } from 'lucide-react'
import { Reveal } from './reveal'
import { toast } from 'sonner'

type NewsletterProps = {
  title: string
  description: string
}

export function Newsletter({ title, description }: NewsletterProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error('Please enter a valid email')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (!res.ok) throw new Error()
      setDone(true)
      toast.success('Subscribed! Watch for exclusive deals.')
      setEmail('')
    } catch {
      toast.error('Failed to subscribe. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="relative py-16 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-4xl mx-auto">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl">
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-primary)]/20 via-[var(--brand-card)] to-[var(--brand-accent)]/10" />
            <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[var(--brand-primary)]/20 blur-3xl animate-soft-pulse" />
            <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[var(--brand-accent)]/15 blur-3xl" />

            {/* Decorative grid */}
            <div className="absolute inset-0 bg-grid opacity-30" />

            <div className="relative glass-strong rounded-3xl p-8 sm:p-12">
              <div className="grid sm:grid-cols-2 gap-8 items-center">
                {/* Left: content */}
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-primary)]/15 px-3 py-1 mb-4">
                    <Gift className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brand-primary)]">
                      Exclusive Deals
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[var(--brand-fg)] tracking-tight">
                    {title}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--brand-fg)]/60">{description}</p>
                </div>

                {/* Right: form */}
                <div>
                  {done ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="glass rounded-2xl p-6 flex flex-col items-center text-center"
                    >
                      <div className="h-12 w-12 rounded-full bg-emerald-500/15 flex items-center justify-center mb-3">
                        <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                      </div>
                      <div className="font-semibold text-[var(--brand-fg)]">You're subscribed!</div>
                      <p className="text-xs text-[var(--brand-fg)]/55 mt-1">
                        We'll send you exclusive combo deals and new arrivals.
                      </p>
                      <button
                        onClick={() => setDone(false)}
                        className="mt-3 text-xs text-[var(--brand-primary)] hover:underline"
                      >
                        Subscribe another email
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={submit} className="space-y-3">
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-fg)]/40" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="your@email.com"
                          className="w-full rounded-2xl bg-white/5 border border-white/10 pl-11 pr-4 py-3.5 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50 transition"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={loading}
                        className="btn-shine w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--brand-primary)] px-5 py-3.5 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition disabled:opacity-60 shadow-lg shadow-[var(--brand-primary)]/25"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Subscribing...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            Subscribe Now
                          </>
                        )}
                      </button>
                      <p className="text-[10px] text-center text-[var(--brand-fg)]/40">
                        No spam. Unsubscribe anytime.
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
