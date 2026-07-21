'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Clock, X, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { useRecentStore } from '@/lib/recent-store'
import type { Product } from '@/lib/types'

type RecentlyViewedProps = {
  products: Product[]
}

export function RecentlyViewed({ products }: RecentlyViewedProps) {
  const { items, clear, hasHydrated } = useRecentStore()

  // Match recent items with full product data
  const recentProducts = items
    .map((item) => {
      const product = products.find((p) => p.id === item.id)
      return product ? { product, viewedAt: item.viewedAt } : null
    })
    .filter((x): x is { product: Product; viewedAt: number } => x !== null)
    .slice(0, 6)

  const handleSelect = () => {
    const el = document.getElementById('products')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  if (!hasHydrated || recentProducts.length < 2) return null

  return (
    <section className="relative py-12 px-4 sm:px-6 overflow-hidden border-t border-white/5">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--brand-primary)]" />
            <h2 className="text-lg font-bold text-[var(--brand-fg)]">Recently Viewed</h2>
            <span className="text-xs text-[var(--brand-fg)]/40">({recentProducts.length})</span>
          </div>
          <button
            onClick={clear}
            className="text-xs text-[var(--brand-fg)]/50 hover:text-destructive transition"
          >
            Clear
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          <AnimatePresence>
            {recentProducts.map(({ product, viewedAt }, i) => {
              const img = product.images.find((im) => im.isMain)?.url || product.images[0]?.url
              return (
                <motion.button
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={handleSelect}
                  className="group relative shrink-0 w-36 sm:w-40 text-left rounded-2xl overflow-hidden glass hover:bg-white/10 transition shadow-lg"
                >
                  <div className="relative aspect-square overflow-hidden bg-black/30">
                    {img && (
                      <Image
                        src={img}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                        sizes="160px"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition" />
                    <div className="absolute bottom-2 right-2 h-7 w-7 rounded-full bg-[var(--brand-primary)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--brand-primary-foreground,#0a0a0b]" />
                    </div>
                  </div>
                  <div className="p-2.5">
                    <div className="text-[9px] uppercase tracking-wider text-[var(--brand-primary)] font-semibold">
                      {product.brand}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-[var(--brand-fg)] line-clamp-2 leading-snug">
                      {product.name}
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
