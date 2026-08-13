'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Grid3x3, X, Search, Phone, Send, MapPin, Star, GitCompare, Check, Eye, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import { Reveal } from './reveal'
import type { Product, Category } from '@/lib/types'
import { parseSpecs } from '@/lib/settings'
import { toast } from 'sonner'
import { useDismissOnEscape } from '@/hooks/use-dismiss-on-escape'
import { useCompareStore } from '@/lib/compare-store'
import { WishlistToggle } from './wishlist'
import { ProductReviews } from './product-reviews'
import { ProductRecommendations } from './recommendations'
import { useRecentStore } from '@/lib/recent-store'

type ProductsProps = {
  eyebrow: string
  title: string
  description: string
  viewMoreLabel: string
  featured: Product[]
  allProducts: Product[]
  categories: Category[]
  phone1: string
  phone2: string
  telegram: string
  mapsLink: string
}

export function Products({
  eyebrow,
  title,
  description,
  viewMoreLabel,
  featured,
  allProducts,
  categories,
  phone1,
  phone2,
  telegram,
  mapsLink,
}: ProductsProps) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [detail, setDetail] = useState<Product | null>(null)
  const [quickView, setQuickView] = useState<Product | null>(null)

  const list = featured.length ? featured : allProducts.slice(0, 5)

  const next = useCallback(() => setIndex((i) => (i + 1) % list.length), [list.length])
  const prev = useCallback(() => setIndex((i) => (i - 1 + list.length) % list.length), [list.length])

  useEffect(() => {
    if (paused || list.length <= 1) return
    const t = setInterval(next, 5000)
    return () => clearInterval(t)
  }, [paused, next, list.length])

  if (!list.length) return null

  return (
    <section id="products" className="relative py-24 sm:py-32 px-4 sm:px-6 overflow-hidden sec-bg-products">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 tex-grid opacity-25" />
        <div className="absolute top-0 left-1/4 h-72 w-72 rounded-full bg-[var(--sa-products)]/22 blur-3xl orb-a" />
        <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-[var(--sb-products)]/22 blur-3xl orb-b" />
      </div>

      <div className="max-w-6xl mx-auto">
        <Reveal className="text-center mb-12">
          <span className="inline-block text-xs font-semibold tracking-[0.3em] uppercase" style={{ color: 'var(--sa-products)' }}>
            {eyebrow}
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--brand-fg)]">
            {title}
          </h2>
          <p className="mt-4 text-[var(--brand-fg)]/60 max-w-2xl mx-auto">{description}</p>
        </Reveal>

        {/* Fan stack */}
        <div
          className="relative h-[420px] sm:h-[480px] flex items-center justify-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {list.map((p, i) => {
            const offset = i - index
            const normalized = ((offset + list.length / 2) % list.length) - Math.floor(list.length / 2)
            const abs = Math.abs(normalized)
            const isActive = normalized === 0
            if (abs > 2) return null
            const rotate = normalized * -12
            const x = normalized * 150
            const scale = isActive ? 1 : 0.82 - abs * 0.06
            const z = 30 - abs * 10
            const opacity = abs > 2 ? 0 : 1 - abs * 0.25
            const img = p.images.find((im) => im.isMain)?.url || p.images[0]?.url || '/uploads/product-1.jpg'
            return (
              <motion.div
                key={p.id}
                className="absolute cursor-pointer"
                style={{ zIndex: z }}
                animate={{ rotate, x, scale, opacity }}
                transition={{ type: 'spring', damping: 26, stiffness: 220 }}
                onClick={() => (isActive ? setDetail(p) : setIndex(i))}
              >
                <div className="relative h-[340px] w-[260px] sm:h-[400px] sm:w-[300px] rounded-3xl overflow-hidden ring-1 ring-white/10 shadow-2xl shadow-black/60 bg-[var(--brand-card)]">
                  <Image src={img} alt={p.name} fill loading={isActive ? 'eager' : 'lazy'} className="object-cover" sizes="300px" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  {p.featured && (
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[var(--brand-primary)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-primary-foreground,#0a0a0b)]">
                      <Star className="h-3 w-3" /> Featured
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <div className="text-[10px] uppercase tracking-wider text-[var(--brand-primary)] font-semibold">
                      {p.brand}
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-white leading-snug line-clamp-2">{p.name}</h3>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3"
                      >
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 backdrop-blur px-3 py-1.5 text-xs font-medium text-white">
                          View details →
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Controls + progress */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            onClick={prev}
            className="h-11 w-11 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition"
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1.5">
            {list.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: i === index ? 28 : 8,
                  background: i === index ? 'var(--brand-primary)' : 'rgba(255,255,255,0.2)',
                }}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="h-11 w-11 inline-flex items-center justify-center rounded-full glass hover:bg-white/10 transition"
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <Reveal className="mt-10 text-center">
          <button
            onClick={() => setCatalogOpen(true)}
            className="inline-flex items-center gap-2 rounded-full glass-strong px-7 py-3.5 text-sm font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition shadow-lg"
          >
            <Grid3x3 className="h-4 w-4 text-[var(--brand-primary)]" />
            {viewMoreLabel}
          </button>
        </Reveal>
      </div>

      {/* Catalog dialog */}
      <CatalogDialog
        open={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        products={allProducts}
        categories={categories}
        onSelect={setDetail}
        onQuickView={setQuickView}
      />

      {/* Detail dialog */}
      <ProductDetail
        product={detail}
        onClose={() => setDetail(null)}
        onSelectProduct={setDetail}
        phone1={phone1}
        phone2={phone2}
        telegram={telegram}
        mapsLink={mapsLink}
        allProducts={allProducts}
      />

      {/* Quick view dialog */}
      <QuickView
        product={quickView}
        onClose={() => setQuickView(null)}
        onViewDetails={(p) => {
          setQuickView(null)
          setDetail(p)
        }}
        phone1={phone1}
      />
    </section>
  )
}

function CatalogDialog({
  open,
  onClose,
  products,
  categories,
  onSelect,
  onQuickView,
}: {
  open: boolean
  onClose: () => void
  products: Product[]
  categories: Category[]
  onSelect: (p: Product) => void
  onQuickView: (p: Product) => void
}) {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<string>('all')
  useDismissOnEscape(open, onClose)

  const filtered = products.filter((p) => {
    const matchesCat = cat === 'all' || p.categoryId === cat
    const q = query.toLowerCase()
    const matchesQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    return matchesCat && matchesQ
  })

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6"
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative glass-strong rounded-3xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 p-5 border-b border-white/10">
              <div>
                <h3 className="text-lg font-bold text-[var(--brand-fg)]">Product Catalog</h3>
                <p className="text-xs text-[var(--brand-fg)]/50">{filtered.length} products</p>
              </div>
              <button
                onClick={onClose}
                className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--brand-fg)]/40" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products, brands..."
                  className="w-full rounded-xl bg-white/5 border border-white/10 pl-10 pr-4 py-2.5 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/50"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                <button
                  onClick={() => setCat('all')}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                    cat === 'all' ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)]' : 'glass text-[var(--brand-fg)]/70 hover:bg-white/10'
                  }`}
                >
                  All
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCat(c.id)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                      cat === c.id ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)]' : 'glass text-[var(--brand-fg)]/70 hover:bg-white/10'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {filtered.length === 0 ? (
                <div className="text-center py-16 text-[var(--brand-fg)]/50">
                  <Search className="h-10 w-10 mx-auto mb-3 opacity-40" />
                  No products found
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {filtered.map((p) => {
                    const img = p.images.find((im) => im.isMain)?.url || p.images[0]?.url
                    return (
                      <div
                        key={p.id}
                        onClick={() => onSelect(p)}
                        className="group relative text-left rounded-2xl overflow-hidden glass hover:bg-white/10 transition shadow-lg cursor-pointer"
                      >
                        <div className="relative aspect-square overflow-hidden bg-black/30">
                          {img && (
                            <Image
                              src={img}
                              alt={p.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                              sizes="200px"
                            />
                          )}
                          {p.featured && (
                            <span className="absolute top-2 left-2 rounded-full bg-[var(--brand-primary)] px-2 py-0.5 text-[9px] font-bold uppercase text-[var(--brand-primary-foreground,#0a0a0b)]">
                              Featured
                            </span>
                          )}
                          {!p.available && (
                            <span className="absolute top-2 right-2 rounded-full bg-red-500/90 px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                              Out
                            </span>
                          )}
                          {/* Quick view button overlay */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              onQuickView(p)
                            }}
                            className="absolute bottom-2 right-2 h-8 w-8 rounded-full bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg"
                            aria-label="Quick view"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="p-3">
                          <div className="text-[9px] uppercase tracking-wider text-[var(--brand-primary)] font-semibold">
                            {p.brand}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-[var(--brand-fg)] line-clamp-2 leading-snug">
                            {p.name}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ProductDetail({
  product,
  onClose,
  onSelectProduct,
  phone1,
  phone2,
  telegram,
  mapsLink,
  allProducts,
}: {
  product: Product | null
  onClose: () => void
  onSelectProduct: (p: Product) => void
  phone1: string
  phone2: string
  telegram: string
  mapsLink: string
  allProducts: Product[]
}) {
  const [activeImg, setActiveImg] = useState(0)
  const specs = product ? parseSpecs(product.specs) : []
  useDismissOnEscape(!!product, onClose)
  const { add: addRecent } = useRecentStore()

  // Track recently viewed product
  useEffect(() => {
    if (product) {
      addRecent({
        id: product.id,
        name: product.name,
        brand: product.brand,
        image: product.images.find((im) => im.isMain)?.url || product.images[0]?.url || null,
        price: product.price,
        viewedAt: Date.now(),
      })
    }
  }, [product, addRecent])

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
        >
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative glass-strong rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 h-9 w-9 inline-flex items-center justify-center rounded-full bg-black/40 backdrop-blur hover:bg-black/60 transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid md:grid-cols-2 overflow-y-auto">
              {/* Images */}
              <div className="relative bg-black/40">
                <div className="relative aspect-square overflow-hidden group/img">
                  <Image
                    src={product.images[activeImg]?.url || product.images[0]?.url || '/uploads/product-1.jpg'}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover/img:scale-110"
                    sizes="(max-width: 768px) 100vw, 400px"
                  />
                  {/* Zoom indicator */}
                  <div className="absolute top-3 right-3 h-8 w-8 rounded-full glass flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition pointer-events-none">
                    <Search className="h-3.5 w-3.5 text-white" />
                  </div>
                </div>
                {product.images.length > 1 && (
                  <div className="flex gap-2 p-3 overflow-x-auto no-scrollbar">
                    {product.images.map((im, i) => (
                      <button
                        key={im.id}
                        onClick={() => setActiveImg(i)}
                        className={`relative h-14 w-14 shrink-0 rounded-lg overflow-hidden ring-2 transition ${
                          i === activeImg ? 'ring-[var(--brand-primary)]' : 'ring-white/10'
                        }`}
                      >
                        <Image src={im.url} alt={im.label || im.url} fill className="object-cover" sizes="56px" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs uppercase tracking-wider text-[var(--brand-primary)] font-semibold">
                    {product.brand}
                  </span>
                  {product.category && (
                    <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] text-[var(--brand-fg)]/60">
                      {product.category.name}
                    </span>
                  )}
                  {product.available ? (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      Available
                    </span>
                  ) : (
                    <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-medium text-red-400">
                      Out of Stock
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-bold text-[var(--brand-fg)] leading-tight">{product.name}</h3>
                {product.model && (
                  <div className="mt-1 text-xs text-[var(--brand-fg)]/50">Model: {product.model}</div>
                )}

                <p className="mt-4 text-sm text-[var(--brand-fg)]/70 leading-relaxed">{product.description}</p>

                {specs.length > 0 && (
                  <div className="mt-5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-fg)]/50 mb-2">
                      Specifications
                    </div>
                    <div className="rounded-xl overflow-hidden border border-white/10">
                      {specs.map((s, i) => (
                        <div
                          key={i}
                          className={`flex justify-between text-xs px-3 py-2 ${
                            i % 2 ? 'bg-white/3' : 'bg-white/5'
                          }`}
                        >
                          <span className="text-[var(--brand-fg)]/55">{s.label}</span>
                          <span className="font-medium text-[var(--brand-fg)]">{s.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contact options */}
                <div className="mt-6">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-fg)]/50 mb-2">
                    Contact to Order
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`tel:${phone1}`}
                      onClick={() => toast.success(`Calling ${phone1}...`)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition"
                    >
                      <Phone className="h-3.5 w-3.5" /> {phone1}
                    </a>
                    <a
                      href={`tel:${phone2}`}
                      onClick={() => toast.success(`Calling ${phone2}...`)}
                      className="inline-flex items-center gap-1.5 rounded-full glass px-4 py-2 text-xs font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
                    >
                      <Phone className="h-3.5 w-3.5" /> {phone2}
                    </a>
                    <a
                      href={telegram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full glass px-4 py-2 text-xs font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
                    >
                      <Send className="h-3.5 w-3.5" /> Telegram
                    </a>
                    <a
                      href={mapsLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full glass px-4 py-2 text-xs font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
                    >
                      <MapPin className="h-3.5 w-3.5" /> Visit Store
                    </a>
                  </div>
                </div>

                {/* Compare + Wishlist buttons */}
                <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-2">
                  <CompareButton product={product} />
                  <WishlistToggle
                    product={{
                      id: product.id,
                      name: product.name,
                      brand: product.brand,
                      image: product.images.find((im) => im.isMain)?.url || product.images[0]?.url || null,
                      price: product.price,
                    }}
                  />
                </div>

                {/* Customer Reviews */}
                <ProductReviews productId={product.id} />

                {/* Product Recommendations */}
                <ProductRecommendations
                  currentId={product.id}
                  categoryId={product.categoryId}
                  products={allProducts}
                  onSelect={(p) => {
                    setActiveImg(0)
                    onSelectProduct(p)
                  }}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function CompareButton({ product }: { product: Product }) {
  const { items, toggle } = useCompareStore()
  const isInCompare = items.some((i) => i.id === product.id)
  const specs = parseSpecs(product.specs)
  const mainImage = product.images.find((im) => im.isMain)?.url || product.images[0]?.url || null

  const handleToggle = () => {
    if (items.length >= 3 && !isInCompare) {
      toast.error('You can compare up to 3 products. Remove one first.')
      return
    }
    toggle({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: mainImage,
      specs,
      category: product.category?.name || null,
      available: product.available,
    })
    toast.success(isInCompare ? 'Removed from comparison' : 'Added to comparison')
  }

  return (
    <button
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
        isInCompare
          ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)]'
          : 'glass text-[var(--brand-fg)] hover:bg-white/10'
      }`}
    >
      {isInCompare ? <Check className="h-3.5 w-3.5" /> : <GitCompare className="h-3.5 w-3.5" />}
      {isInCompare ? 'In Comparison' : 'Add to Compare'}
    </button>
  )
}

function QuickView({
  product,
  onClose,
  onViewDetails,
  phone1,
}: {
  product: Product | null
  onClose: () => void
  onViewDetails: (p: Product) => void
  phone1: string
}) {
  useDismissOnEscape(!!product, onClose)
  const specs = product ? parseSpecs(product.specs).slice(0, 4) : []
  const img = product?.images.find((im) => im.isMain)?.url || product?.images[0]?.url

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[85] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            className="relative glass-strong rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:bg-black/60 transition"
            >
              <X className="h-4 w-4 text-white" />
            </button>

            <div className="grid sm:grid-cols-2">
              {/* Image */}
              <div className="relative aspect-square sm:aspect-auto bg-black/30">
                {img && (
                  <Image src={img} alt={product.name} fill className="object-cover" sizes="300px" />
                )}
                {product.featured && (
                  <span className="absolute top-3 left-3 rounded-full bg-[var(--brand-primary)] px-2.5 py-1 text-[10px] font-bold uppercase text-[var(--brand-primary-foreground,#0a0a0b)]">
                    <Star className="h-2.5 w-2.5 inline mr-0.5" fill="currentColor" /> Featured
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-5 flex flex-col">
                <div className="text-[10px] uppercase tracking-wider text-[var(--brand-primary)] font-semibold">
                  {product.brand}
                </div>
                <h3 className="mt-1 text-lg font-bold text-[var(--brand-fg)] leading-tight line-clamp-2">
                  {product.name}
                </h3>
                {product.category && (
                  <span className="mt-1.5 inline-block w-fit rounded-full bg-white/8 px-2 py-0.5 text-[10px] text-[var(--brand-fg)]/60">
                    {product.category.name}
                  </span>
                )}

                <p className="mt-3 text-xs text-[var(--brand-fg)]/65 line-clamp-3 leading-relaxed">
                  {product.description}
                </p>

                {/* Quick specs */}
                {specs.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {specs.map((sp, i) => (
                      <div key={i} className="flex justify-between text-[11px]">
                        <span className="text-[var(--brand-fg)]/50">{sp.label}</span>
                        <span className="font-medium text-[var(--brand-fg)]">{sp.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-auto pt-4 space-y-2">
                  <button
                    onClick={() => onViewDetails(product)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition"
                  >
                    View Full Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <a
                    href={`tel:${phone1}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full glass px-4 py-2.5 text-xs font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call to Order
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
