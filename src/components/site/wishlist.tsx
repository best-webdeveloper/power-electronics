'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, X, Trash2, Phone, ShoppingBag, Share2 } from 'lucide-react'
import { useWishlistStore } from '@/lib/wishlist-store'
import { toast } from 'sonner'

export function WishlistButton() {
  const { items, remove, clear } = useWishlistStore()
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Floating action button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, type: 'spring' }}
        onClick={() => setOpen(true)}
        className="fixed top-20 right-4 z-40 h-11 w-11 rounded-full glass-strong flex items-center justify-center text-[var(--brand-fg)] hover:bg-white/10 transition shadow-lg group"
        aria-label="Wishlist"
      >
        <Heart className={`h-5 w-5 transition ${items.length > 0 ? 'fill-[var(--brand-primary)] text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/60 group-hover:text-[var(--brand-fg)]'}`} />
        {items.length > 0 && (
          <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)] text-[10px] font-bold flex items-center justify-center">
            {items.length}
          </span>
        )}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-start justify-end p-4 pt-20"
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="relative glass-strong rounded-3xl w-full max-w-sm max-h-[75vh] flex flex-col overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-[var(--brand-primary)] fill-[var(--brand-primary)]" />
                  <h3 className="font-bold text-[var(--brand-fg)]">Wishlist</h3>
                  <span className="text-xs text-[var(--brand-fg)]/50">({items.length})</span>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {items.length === 0 ? (
                  <div className="py-12 text-center text-[var(--brand-fg)]/40">
                    <Heart className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">Your wishlist is empty</p>
                    <p className="text-xs mt-1">Save products you're interested in</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-2 rounded-xl glass hover:bg-white/5 transition group">
                        <div className="h-14 w-14 rounded-lg overflow-hidden shrink-0 ring-1 ring-white/10">
                          {item.image && <img src={item.image} alt={item.name} className="h-full w-full object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-[var(--brand-primary)] font-medium">{item.brand}</div>
                          <div className="text-sm font-medium text-[var(--brand-fg)] line-clamp-2">{item.name}</div>
                          {item.price && <div className="text-xs text-[var(--brand-fg)]/50 mt-0.5">{item.price}</div>}
                        </div>
                        <button
                          onClick={() => {
                            remove(item.id)
                            toast.success('Removed from wishlist')
                          }}
                          className="h-8 w-8 rounded-full bg-white/5 hover:bg-destructive/15 hover:text-destructive flex items-center justify-center transition shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {items.length > 0 && (
                <div className="p-4 border-t border-white/10 space-y-2">
                  <div className="flex gap-2">
                    <a
                      href="tel:0939399090"
                      onClick={() => toast.success('Calling 0939399090...')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--brand-primary)] px-5 py-3 text-sm font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition"
                    >
                      <Phone className="h-4 w-4" />
                      Call
                    </a>
                    <button
                      onClick={() => {
                        const ids = items.map((i) => i.id).join(',')
                        const url = `${window.location.origin}/?wishlist=${ids}`
                        navigator.clipboard.writeText(url).then(() => {
                          toast.success('Wishlist link copied to clipboard!')
                        }).catch(() => {
                          toast.error('Failed to copy link')
                        })
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-full glass px-4 py-3 text-sm font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
                      title="Share wishlist"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => {
                      clear()
                      toast.success('Wishlist cleared')
                    }}
                    className="w-full text-xs text-[var(--brand-fg)]/50 hover:text-destructive transition"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// Reusable heart toggle for product cards/details
export function WishlistToggle({ product }: { product: { id: string; name: string; brand: string; image: string | null; price: string } }) {
  const { items, toggle } = useWishlistStore()
  const isInWishlist = items.some((i) => i.id === product.id)

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggle(product)
    toast.success(isInWishlist ? 'Removed from wishlist' : 'Added to wishlist')
  }

  return (
    <button
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
        isInWishlist
          ? 'bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/30'
          : 'glass text-[var(--brand-fg)] hover:bg-white/10'
      }`}
    >
      <Heart className={`h-3.5 w-3.5 ${isInWishlist ? 'fill-[var(--brand-primary)]' : ''}`} />
      {isInWishlist ? 'Saved' : 'Save'}
    </button>
  )
}
