'use client'

import { motion } from 'framer-motion'
import { Sparkles, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { Reveal } from './reveal'
import type { Product } from '@/lib/types'

type RecommendationsProps = {
  currentId: string
  categoryId: string | null
  products: Product[]
  onSelect: (p: Product) => void
}

export function ProductRecommendations({ currentId, categoryId, products, onSelect }: RecommendationsProps) {
  // Find related products: same category first, then any others
  const sameCategory = products.filter(
    (p) => p.id !== currentId && p.categoryId === categoryId
  )
  const others = products.filter(
    (p) => p.id !== currentId && p.categoryId !== categoryId
  )
  const related = [...sameCategory, ...others].slice(0, 4)

  if (related.length === 0) return null

  return (
    <div className="mt-6">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="h-4 w-4 text-[var(--brand-primary)]" />
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-fg)]/50">
          You Might Also Like
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {related.map((p, i) => {
          const img = p.images.find((im) => im.isMain)?.url || p.images[0]?.url
          return (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => onSelect(p)}
              className="group text-left rounded-2xl overflow-hidden glass hover:bg-white/10 transition shadow-lg"
            >
              <div className="relative aspect-square overflow-hidden bg-black/30">
                {img && (
                  <Image
                    src={img}
                    alt={p.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    sizes="120px"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition" />
                <div className="absolute bottom-2 right-2 h-7 w-7 rounded-full bg-[var(--brand-primary)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--brand-primary-foreground,#0a0a0b]" />
                </div>
              </div>
              <div className="p-2.5">
                <div className="text-[9px] uppercase tracking-wider text-[var(--brand-primary)] font-semibold">
                  {p.brand}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[var(--brand-fg)] line-clamp-2 leading-snug">
                  {p.name}
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
