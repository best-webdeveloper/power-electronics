'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, MessageCircle, Send, Loader2, ChevronDown, ThumbsUp, ArrowUpDown } from 'lucide-react'
import { toast } from 'sonner'

type Review = {
  id: string
  name: string
  rating: number
  title: string
  comment: string
  helpful: number
  createdAt: string
}

type ReviewsProps = {
  productId: string
}

export function ProductReviews({ productId }: ReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [average, setAverage] = useState(0)
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set())
  const [voting, setVoting] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'helpful' | 'recent' | 'rating'>('helpful')

  // Form state
  const [name, setName] = useState('')
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    load()
  }, [productId])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch(`/api/reviews?productId=${productId}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      setReviews(data.reviews || [])
      setAverage(data.average || 0)
      setCount(data.count || 0)
    } catch {
      /* ignore */
    } finally {
      setLoading(false)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Please enter your name')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, name, rating, title, comment }),
      })
      if (!res.ok) throw new Error()
      toast.success('Review submitted! It will appear after approval.')
      setName('')
      setRating(5)
      setTitle('')
      setComment('')
      setShowForm(false)
    } catch {
      toast.error('Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  async function vote(reviewId: string) {
    if (votedIds.has(reviewId)) {
      toast.info('You already voted for this review')
      return
    }
    setVoting(reviewId)
    try {
      const res = await fetch(`/api/reviews/${reviewId}/vote`, { method: 'POST' })
      if (res.status === 409) {
        toast.info('You already voted for this review')
        setVotedIds((prev) => new Set(prev).add(reviewId))
        return
      }
      if (!res.ok) throw new Error()
      const data = await res.json()
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, helpful: data.helpful } : r))
      )
      setVotedIds((prev) => new Set(prev).add(reviewId))
      toast.success('Thanks for your feedback!')
    } catch {
      toast.error('Failed to vote')
    } finally {
      setVoting(null)
    }
  }

  // Sort reviews
  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortBy === 'helpful') return b.helpful - a.helpful || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    if (sortBy === 'rating') return b.rating - a.rating || b.helpful - a.helpful
    // recent
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
  const displayedReviews = showAll ? sortedReviews : sortedReviews.slice(0, 3)

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-[var(--brand-primary)]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-fg)]/50">
            Customer Reviews
          </span>
        </div>
        {count > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${i < Math.round(average) ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/20'}`}
                  fill="currentColor"
                />
              ))}
            </div>
            <span className="text-xs font-medium text-[var(--brand-fg)]/70">{average} ({count})</span>
          </div>
        )}
      </div>

      {/* Sort controls */}
      {count > 1 && !loading && (
        <div className="flex items-center gap-1.5 mb-3">
          <ArrowUpDown className="h-3 w-3 text-[var(--brand-fg)]/40" />
          <span className="text-[10px] text-[var(--brand-fg)]/40 mr-1">Sort:</span>
          {([
            { key: 'helpful', label: 'Most Helpful' },
            { key: 'recent', label: 'Most Recent' },
            { key: 'rating', label: 'Highest Rated' },
          ] as const).map((opt) => (
            <button
              key={opt.key}
              onClick={() => setSortBy(opt.key)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition ${
                sortBy === opt.key
                  ? 'bg-[var(--brand-primary)]/15 text-[var(--brand-primary)]'
                  : 'glass text-[var(--brand-fg)]/50 hover:bg-white/10'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="py-4 text-center text-xs text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading reviews...
        </div>
      ) : count === 0 ? (
        <div className="py-4 text-center">
          <p className="text-xs text-[var(--brand-fg)]/50 mb-3">No reviews yet. Be the first to review!</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {displayedReviews.map((review, i) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-xl p-3"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-[10px] font-bold text-[var(--brand-primary-foreground,#0a0a0b)]">
                      {review.name.charAt(0)}
                    </div>
                    <span className="text-xs font-medium text-[var(--brand-fg)]">{review.name}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        className={`h-2.5 w-2.5 ${j < review.rating ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/20'}`}
                        fill="currentColor"
                      />
                    ))}
                  </div>
                </div>
                {review.title && (
                  <div className="text-xs font-semibold text-[var(--brand-fg)] mb-0.5">{review.title}</div>
                )}
                {review.comment && (
                  <p className="text-[11px] text-[var(--brand-fg)]/65 leading-relaxed">{review.comment}</p>
                )}
                {/* Helpful vote button */}
                <button
                  onClick={() => vote(review.id)}
                  disabled={voting === review.id || votedIds.has(review.id)}
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium transition ${
                    votedIds.has(review.id)
                      ? 'bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] cursor-default'
                      : 'glass text-[var(--brand-fg)]/60 hover:bg-white/10'
                  }`}
                >
                  {voting === review.id ? (
                    <Loader2 className="h-2.5 w-2.5 animate-spin" />
                  ) : (
                    <ThumbsUp className={`h-2.5 w-2.5 ${votedIds.has(review.id) ? 'fill-[var(--brand-primary)]' : ''}`} />
                  )}
                  Helpful{review.helpful > 0 ? ` (${review.helpful})` : ''}
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {reviews.length > 3 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full flex items-center justify-center gap-1 py-1.5 text-xs text-[var(--brand-primary)] hover:underline"
            >
              {showAll ? 'Show less' : `Show ${reviews.length - 3} more reviews`}
              <ChevronDown className={`h-3 w-3 transition ${showAll ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      )}

      {/* Review form */}
      <AnimatePresence>
        {showForm ? (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={submit}
            className="mt-3 space-y-2 overflow-hidden"
          >
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name *"
              className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-1 focus:ring-[var(--brand-primary)]/50"
            />
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--brand-fg)]/60">Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRating(r)}
                  >
                    <Star
                      className={`h-5 w-5 transition ${r <= rating ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/20'}`}
                      fill="currentColor"
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Review title (optional)"
              className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-1 focus:ring-[var(--brand-primary)]/50"
            />
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience... (optional)"
              rows={2}
              className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-[var(--brand-fg)] placeholder:text-[var(--brand-fg)]/40 focus:outline-none focus:ring-1 focus:ring-[var(--brand-primary)]/50 resize-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-primary-foreground,#0a0a0b)] hover:brightness-110 transition disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                Submit Review
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-full glass px-4 py-2 text-xs font-medium text-[var(--brand-fg)] hover:bg-white/10 transition"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-full glass px-4 py-2.5 text-xs font-semibold text-[var(--brand-fg)] hover:bg-white/10 transition"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
            Write a Review
          </button>
        )}
      </AnimatePresence>
    </div>
  )
}
