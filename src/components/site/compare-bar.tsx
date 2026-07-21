'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GitCompare, X, Check, Plus, Trash2, Phone, Send, MapPin } from 'lucide-react'
import { useCompareStore } from '@/lib/compare-store'
import { toast } from 'sonner'

export function CompareBar() {
  const { items, isOpen, remove, clear, close, open } = useCompareStore()
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      {/* Floating bar */}
      <AnimatePresence>
        {items.length > 0 && !showModal && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 280 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl"
          >
            <div className="glass-strong rounded-2xl shadow-2xl border border-[var(--brand-primary)]/20 p-3 flex items-center gap-3">
              <div className="flex items-center gap-2 shrink-0">
                <div className="h-9 w-9 rounded-xl bg-[var(--brand-primary)]/15 flex items-center justify-center">
                  <GitCompare className="h-4 w-4 text-[var(--brand-primary)]" />
                </div>
                <div className="hidden sm:block">
                  <div className="text-xs font-semibold text-[var(--brand-fg)]">Compare</div>
                  <div className="text-[10px] text-[var(--brand-fg)]/50">{items.length} selected</div>
                </div>
              </div>

              {/* Product thumbnails */}
              <div className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar">
                {items.map((item) => (
                  <div key={item.id} className="relative shrink-0 group">
                    <div className="h-12 w-12 rounded-lg overflow-hidden ring-1 ring-white/10">
                      {item.image && (
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <button
                      onClick={() => remove(item.id)}
                      className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {items.length < 3 && (
                  <div className="h-12 w-12 rounded-lg border-2 border-dashed border-white/15 flex items-center justify-center shrink-0">
                    <Plus className="h-4 w-4 text-[var(--brand-fg)]/30" />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowModal(true)}
                  disabled={items.length < 2}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <GitCompare className="h-3.5 w-3.5" />
                  Compare
                </button>
                <button
                  onClick={clear}
                  className="h-8 w-8 rounded-full glass flex items-center justify-center text-[var(--brand-fg)]/60 hover:text-destructive transition"
                  aria-label="Clear all"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={close}
                  className="h-8 w-8 rounded-full glass flex items-center justify-center text-[var(--brand-fg)]/60 hover:text-[var(--brand-fg)] transition"
                  aria-label="Hide"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden toggle to reopen */}
      <AnimatePresence>
        {items.length > 0 && !isOpen && !showModal && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={open}
            className="fixed bottom-4 right-4 z-50 h-12 w-12 rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)] shadow-xl flex items-center justify-center"
          >
            <GitCompare className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-white text-[10px] font-bold flex items-center justify-center">
              {items.length}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Comparison modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
          >
            <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={() => setShowModal(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative glass-strong rounded-3xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <GitCompare className="h-5 w-5 text-[var(--brand-primary)]" />
                  <h3 className="text-lg font-bold text-[var(--brand-fg)]">Product Comparison</h3>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-5">
                {items.length < 2 ? (
                  <div className="py-16 text-center text-[var(--brand-fg)]/50">
                    <GitCompare className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    Select at least 2 products to compare
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <tbody>
                        {/* Image row */}
                        <tr>
                          <td className="sticky left-0 bg-[var(--brand-card)] z-10 p-3 w-32">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/40">Image</span>
                          </td>
                          {items.map((item) => (
                            <td key={item.id} className="p-3 min-w-[180px] align-top">
                              <div className="relative aspect-square rounded-xl overflow-hidden ring-1 ring-white/10">
                                {item.image && (
                                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                                )}
                                <button
                                  onClick={() => remove(item.id)}
                                  className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 backdrop-blur text-white flex items-center justify-center hover:bg-destructive transition"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          ))}
                        </tr>
                        {/* Name row */}
                        <CompareRow label="Name">
                          {items.map((item) => (
                            <td key={item.id} className="p-3 min-w-[180px]">
                              <div className="font-semibold text-sm text-[var(--brand-fg)]">{item.name}</div>
                            </td>
                          ))}
                        </CompareRow>
                        {/* Brand row */}
                        <CompareRow label="Brand">
                          {items.map((item) => (
                            <td key={item.id} className="p-3 min-w-[180px]">
                              <span className="text-xs text-[var(--brand-primary)] font-medium">{item.brand}</span>
                            </td>
                          ))}
                        </CompareRow>
                        {/* Price row */}
                        <CompareRow label="Price">
                          {items.map((item) => (
                            <td key={item.id} className="p-3 min-w-[180px]">
                              <span className="text-sm font-bold brand-grad-text">{item.price || 'Contact for price'}</span>
                            </td>
                          ))}
                        </CompareRow>
                        {/* Availability row */}
                        <CompareRow label="Availability">
                          {items.map((item) => (
                            <td key={item.id} className="p-3 min-w-[180px]">
                              {item.available ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                                  <Check className="h-3 w-3" /> In Stock
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-medium text-red-400">
                                  Out of Stock
                                </span>
                              )}
                            </td>
                          ))}
                        </CompareRow>
                        {/* Category row */}
                        <CompareRow label="Category">
                          {items.map((item) => (
                            <td key={item.id} className="p-3 min-w-[180px]">
                              <span className="text-xs text-[var(--brand-fg)]/60">{item.category || '—'}</span>
                            </td>
                          ))}
                        </CompareRow>
                        {/* Specs rows — collect all unique spec labels */}
                        {getAllSpecLabels(items).map((label) => (
                          <CompareRow key={label} label={label}>
                            {items.map((item) => {
                              const spec = item.specs.find((s) => s.label === label)
                              return (
                                <td key={item.id} className="p-3 min-w-[180px]">
                                  <span className="text-xs text-[var(--brand-fg)]/70">{spec?.value || '—'}</span>
                                </td>
                              )
                            })}
                          </CompareRow>
                        ))}
                        {/* Contact row */}
                        <CompareRow label="Order">
                          {items.map((item) => (
                            <td key={item.id} className="p-3 min-w-[180px]">
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  onClick={() => toast.success('Calling 0939399090...')}
                                  className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-primary)] px-2.5 py-1 text-[10px] font-semibold text-[var(--brand-primary-foreground,#0a0a0b)]"
                                >
                                  <Phone className="h-2.5 w-2.5" /> Call
                                </button>
                                <button
                                  onClick={() => toast.success('Opening Telegram...')}
                                  className="inline-flex items-center gap-1 rounded-full glass px-2.5 py-1 text-[10px] font-semibold text-[var(--brand-fg)]"
                                >
                                  <Send className="h-2.5 w-2.5" /> Telegram
                                </button>
                              </div>
                            </td>
                          ))}
                        </CompareRow>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function CompareRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-t border-white/5">
      <td className="sticky left-0 bg-[var(--brand-card)] z-10 p-3 w-32">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/40">{label}</span>
      </td>
      {children}
    </tr>
  )
}

function getAllSpecLabels(items: { specs: { label: string; value: string }[] }[]) {
  const labels = new Set<string>()
  items.forEach((item) => item.specs.forEach((s) => labels.add(s.label)))
  return Array.from(labels)
}
