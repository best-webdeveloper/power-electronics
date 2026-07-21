'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Package, HelpCircle, Images, ArrowRight, CornerDownLeft, Video, Music, Instagram, Clock } from 'lucide-react'
import { toast } from 'sonner'

type SearchResult = {
  products: { id: string; name: string; brand: string; image: string | null; snippet?: string; type: 'product' }[]
  faqs: { id: string; question: string; answer: string; category: string; type: 'faq' }[]
  gallery: { id: string; url: string; caption: string; type: 'gallery' }[]
  videos: { id: string; title: string; description: string; platform: string; thumbnail: string; type: 'video' }[]
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult>({ products: [], faqs: [], gallery: [], videos: [] })
  const [loading, setLoading] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const saved = localStorage.getItem('pe-recent-searches')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch {}
    return []
  })
  const inputRef = useRef<HTMLInputElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('pe-recent-searches')
      if (saved) setRecentSearches(JSON.parse(saved))
    } catch {}
  }, [])

  const saveRecentSearch = (q: string) => {
    const updated = [q, ...recentSearches.filter((s) => s !== q)].slice(0, 5)
    setRecentSearches(updated)
    try {
      localStorage.setItem('pe-recent-searches', JSON.stringify(updated))
    } catch {}
  }

  // Open on Cmd/Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Focus input when opened + reload recent searches
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
      // Reload recent searches from localStorage when dialog opens
      try {
        const saved = localStorage.getItem('pe-recent-searches')
        if (saved) {
          const parsed = JSON.parse(saved)
          if (Array.isArray(parsed)) {
            setRecentSearches(parsed)
          }
        }
      } catch {}
    } else {
      setQuery('')
      setResults({ products: [], faqs: [], gallery: [], videos: [] })
      setActiveIndex(0)
    }
  }, [open])

  // Debounced search
  const search = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults({ products: [], faqs: [], gallery: [], videos: [] })
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setResults(data)
      setActiveIndex(0)
    } catch {
      toast.error('Search failed')
    } finally {
      setLoading(false)
    }
  }, [])

  const onQueryChange = (val: string) => {
    setQuery(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(val), 250)
  }

  const allResults = [
    ...results.products.map((p) => ({ ...p, href: '#products' })),
    ...results.videos.map((v) => ({ ...v, href: '#videos' })),
    ...results.faqs.map((f) => ({ ...f, href: '#faq' })),
    ...results.gallery.map((g) => ({ ...g, href: '#gallery' })),
  ]

  const totalCount = allResults.length

  // Highlight matching text
  function highlight(text: string, q: string) {
    if (!q) return text
    const lower = text.toLowerCase()
    const ql = q.toLowerCase()
    const idx = lower.indexOf(ql)
    if (idx < 0) return text
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-[var(--brand-primary)]/30 text-[var(--brand-fg)] rounded px-0.5">
          {text.slice(idx, idx + q.length)}
        </mark>
        {text.slice(idx + q.length)}
      </>
    )
  }

  const selectResult = (item: (typeof allResults)[0]) => {
    setOpen(false)
    if (query.trim()) saveRecentSearch(query.trim())
    if (item.href) {
      const el = document.querySelector(item.href)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
    toast.success(`Jumped to ${item.type}`)
  }

  // Keyboard navigation
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, totalCount - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (allResults[activeIndex]) selectResult(allResults[activeIndex])
    }
  }

  let resultIdx = -1

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="hidden md:inline-flex items-center gap-2 rounded-full glass px-3.5 py-2 text-xs font-medium text-[var(--brand-fg)]/60 hover:bg-white/10 hover:text-[var(--brand-fg)] transition group"
        aria-label="Search"
      >
        <Search className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
        <span>Search...</span>
        <kbd className="hidden lg:inline-flex items-center gap-0.5 rounded bg-white/8 px-1.5 py-0.5 text-[10px] font-mono text-[var(--brand-fg)]/50">
          ⌘K
        </kbd>
      </button>

      <button
        onClick={() => setOpen(true)}
        className="md:hidden h-9 w-9 inline-flex items-center justify-center rounded-full glass text-[var(--brand-fg)] hover:bg-white/10 transition"
        aria-label="Search"
      >
        <Search className="h-4 w-4" />
      </button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4"
          >
            <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: -10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-xl glass-strong rounded-2xl overflow-hidden shadow-2xl"
            >
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 border-b border-white/10">
                <Search className="h-5 w-5 text-[var(--brand-primary)] shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Search products, FAQs, gallery..."
                  className="flex-1 bg-transparent py-4 text-sm text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none"
                />
                {loading && (
                  <div className="h-4 w-4 rounded-full border-2 border-[var(--brand-primary)]/30 border-t-[var(--brand-primary)] animate-spin" />
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="h-7 w-7 inline-flex items-center justify-center rounded-lg hover:bg-white/10 transition"
                >
                  <X className="h-4 w-4 text-[var(--brand-fg)]/60" />
                </button>
              </div>

              {/* Results */}
              <div className="max-h-[60vh] overflow-y-auto">
                {query.trim().length < 2 ? (
                  <div className="p-6">
                    {recentSearches.length > 0 && (
                      <div className="mb-5">
                        <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/40 mb-2 px-2">
                          Recent Searches
                        </div>
                        <div className="space-y-1">
                          {recentSearches.map((s, i) => (
                            <button
                              key={i}
                              onClick={() => onQueryChange(s)}
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/5 transition text-left"
                            >
                              <Clock className="h-3.5 w-3.5 text-[var(--brand-fg)]/40" />
                              <span className="text-sm text-[var(--brand-fg)]/70">{s}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="text-center py-4">
                      <Search className="h-8 w-8 mx-auto mb-2 text-[var(--brand-fg)]/30" />
                      <p className="text-sm text-[var(--brand-fg)]/50">Start typing to search across the site</p>
                      <div className="mt-4 flex flex-wrap gap-2 justify-center">
                        {['Samsung', 'Refrigerator', 'Warranty', 'Washing Machine'].map((st) => (
                          <button
                            key={st}
                            onClick={() => onQueryChange(st)}
                            className="rounded-full glass px-3 py-1 text-xs text-[var(--brand-fg)]/60 hover:bg-white/10 transition"
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : totalCount === 0 && !loading ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-[var(--brand-fg)]/50">No results for "{query}"</p>
                  </div>
                ) : (
                  <div className="p-2">
                    {/* Products */}
                    {results.products.length > 0 && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2 px-3 py-2">
                          <Package className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/50">
                            Products
                          </span>
                        </div>
                        {results.products.map((p) => {
                          resultIdx++
                          const idx = resultIdx
                          return (
                            <button
                              key={p.id}
                              onClick={() => selectResult({ ...p, href: '#products' })}
                              onMouseEnter={() => setActiveIndex(idx)}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition text-left ${
                                activeIndex === idx ? 'bg-white/8' : 'hover:bg-white/5'
                              }`}
                            >
                              {p.image ? (
                                <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover shrink-0" />
                              ) : (
                                <div className="h-10 w-10 rounded-lg glass flex items-center justify-center shrink-0">
                                  <Package className="h-4 w-4 text-[var(--brand-primary)]" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-[var(--brand-fg)] truncate">{highlight(p.name, query)}</div>
                                <div className="text-[11px] text-[var(--brand-primary)]">{p.brand}</div>
                                {p.snippet && (
                                  <div className="text-[10px] text-[var(--brand-fg)]/45 line-clamp-1 mt-0.5">{highlight(p.snippet, query)}</div>
                                )}
                              </div>
                              {activeIndex === idx && <CornerDownLeft className="h-3.5 w-3.5 text-[var(--brand-fg)]/40" />}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {/* Videos */}
                    {results.videos.length > 0 && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2 px-3 py-2">
                          <Video className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/50">
                            Videos
                          </span>
                        </div>
                        {results.videos.map((v) => {
                          resultIdx++
                          const idx = resultIdx
                          return (
                            <button
                              key={v.id}
                              onClick={() => selectResult({ ...v, href: '#videos' })}
                              onMouseEnter={() => setActiveIndex(idx)}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition text-left ${
                                activeIndex === idx ? 'bg-white/8' : 'hover:bg-white/5'
                              }`}
                            >
                              <div className="relative h-10 w-10 rounded-lg overflow-hidden shrink-0">
                                <img src={v.thumbnail} alt={v.title} className="h-full w-full object-cover" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                  {v.platform === 'instagram' ? <Instagram className="h-3.5 w-3.5 text-white" /> : <Music className="h-3.5 w-3.5 text-white" />}
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-[var(--brand-fg)] truncate">{highlight(v.title, query)}</div>
                                <div className="text-[10px] text-[var(--brand-fg)]/45 line-clamp-1">{highlight(v.description, query)}</div>
                                <div className="text-[11px] text-[var(--brand-fg)]/50 capitalize">{v.platform}</div>
                              </div>
                              {activeIndex === idx && <CornerDownLeft className="h-3.5 w-3.5 text-[var(--brand-fg)]/40" />}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {/* FAQs */}
                    {results.faqs.length > 0 && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2 px-3 py-2">
                          <HelpCircle className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/50">
                            FAQs
                          </span>
                        </div>
                        {results.faqs.map((f) => {
                          resultIdx++
                          const idx = resultIdx
                          return (
                            <button
                              key={f.id}
                              onClick={() => selectResult({ ...f, href: '#faq' })}
                              onMouseEnter={() => setActiveIndex(idx)}
                              className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl transition text-left ${
                                activeIndex === idx ? 'bg-white/8' : 'hover:bg-white/5'
                              }`}
                            >
                              <div className="h-8 w-8 rounded-lg glass flex items-center justify-center shrink-0 mt-0.5">
                                <HelpCircle className="h-4 w-4 text-[var(--brand-primary)]" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-[var(--brand-fg)] line-clamp-1">{highlight(f.question, query)}</div>
                                <div className="text-[11px] text-[var(--brand-fg)]/50 line-clamp-1">{highlight(f.answer, query)}</div>
                              </div>
                              {activeIndex === idx && <CornerDownLeft className="h-3.5 w-3.5 text-[var(--brand-fg)]/40 mt-1" />}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {/* Gallery */}
                    {results.gallery.length > 0 && (
                      <div className="mb-2">
                        <div className="flex items-center gap-2 px-3 py-2">
                          <Images className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/50">
                            Gallery
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 px-3">
                          {results.gallery.map((g) => {
                            resultIdx++
                            const idx = resultIdx
                            return (
                              <button
                                key={g.id}
                                onClick={() => selectResult({ ...g, href: '#gallery' })}
                                onMouseEnter={() => setActiveIndex(idx)}
                                className={`relative aspect-square rounded-lg overflow-hidden ring-2 transition ${
                                  activeIndex === idx ? 'ring-[var(--brand-primary)]' : 'ring-transparent'
                                }`}
                              >
                                <img src={g.url} alt={g.caption} className="h-full w-full object-cover" />
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-white/10 px-4 py-2.5 flex items-center justify-between text-[10px] text-[var(--brand-fg)]/40">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <kbd className="rounded bg-white/8 px-1.5 py-0.5 font-mono">↑↓</kbd> navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded bg-white/8 px-1.5 py-0.5 font-mono">↵</kbd> select
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded bg-white/8 px-1.5 py-0.5 font-mono">esc</kbd> close
                  </span>
                </div>
                {totalCount > 0 && <span>{totalCount} results</span>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
