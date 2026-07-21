'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Trash2, Star, Check, X, MessageCircle, Clock, ThumbsUp, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'

type Review = {
  id: string
  productId: string
  name: string
  rating: number
  title: string
  comment: string
  helpful: number
  approved: boolean
  createdAt: string
  product: { name: string } | null
}

type Stats = {
  total: number
  pending: number
  approved: number
  totalVotes: number
  avgRating: number
}

export function ReviewsModule() {
  const [items, setItems] = useState<Review[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('pending')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/reviews')
      if (!res.ok) throw new Error()
      const data = await res.json()
      setItems(data.reviews || [])
      setStats(data.stats || null)
    } catch {
      toast.error('Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function toggleApprove(id: string, approved: boolean) {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: !approved }),
      })
      if (!res.ok) throw new Error()
      toast.success(!approved ? 'Review approved' : 'Review unapproved')
      load()
    } catch {
      toast.error('Failed to update')
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this review?')) return
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Review deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const filtered = items.filter((r) => {
    if (filter === 'pending') return !r.approved
    if (filter === 'approved') return r.approved
    return true
  })

  const pendingCount = items.filter((r) => !r.approved).length
  const approvedCount = items.filter((r) => r.approved).length

  function fmtDate(iso: string) {
    const d = new Date(iso)
    const now = new Date()
    const diff = (now.getTime() - d.getTime()) / 1000
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
    return d.toLocaleDateString()
  }

  return (
    <div className="space-y-4">
      {/* Stats cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="glass p-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
                <MessageCircle className="h-4 w-4 text-amber-400" />
              </div>
              <div>
                <div className="text-lg font-bold text-[var(--brand-fg)]">{stats.total}</div>
                <div className="text-[10px] text-[var(--brand-fg)]/50">Total Reviews</div>
              </div>
            </div>
          </Card>
          <Card className="glass p-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
                <Clock className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <div className="text-lg font-bold text-[var(--brand-fg)]">{stats.pending}</div>
                <div className="text-[10px] text-[var(--brand-fg)]/50">Pending</div>
              </div>
            </div>
          </Card>
          <Card className="glass p-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <ThumbsUp className="h-4 w-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-lg font-bold text-[var(--brand-fg)]">{stats.totalVotes}</div>
                <div className="text-[10px] text-[var(--brand-fg)]/50">Helpful Votes</div>
              </div>
            </div>
          </Card>
          <Card className="glass p-3">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-[var(--brand-primary)]/15 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-[var(--brand-primary)]" />
              </div>
              <div>
                <div className="text-lg font-bold text-[var(--brand-fg)]">{stats.avgRating}</div>
                <div className="text-[10px] text-[var(--brand-fg)]/50">Avg Rating</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex items-center gap-2">
        {([
          { key: 'pending', label: 'Pending', count: pendingCount },
          { key: 'approved', label: 'Approved', count: approvedCount },
          { key: 'all', label: 'All', count: items.length },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              filter === tab.key
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground,#0a0a0b)]'
                : 'glass text-[var(--brand-fg)]/70 hover:bg-white/10'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {loading ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40 flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="glass p-10 text-center text-[var(--brand-fg)]/40">
          <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
          No {filter === 'pending' ? 'pending' : filter === 'approved' ? 'approved' : ''} reviews.
        </Card>
      ) : (
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          {filtered.map((review) => (
            <Card key={review.id} className="glass p-4">
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-xs font-bold text-[var(--brand-primary-foreground,#0a0a0b)] shrink-0">
                  {review.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-[var(--brand-fg)]">{review.name}</span>
                      {!review.approved && (
                        <Badge variant="secondary" className="text-[9px] bg-amber-500/15 text-amber-400">
                          <Clock className="h-2.5 w-2.5 mr-0.5" /> Pending
                        </Badge>
                      )}
                      {review.approved && (
                        <Badge variant="secondary" className="text-[9px] bg-emerald-500/15 text-emerald-400">
                          <Check className="h-2.5 w-2.5 mr-0.5" /> Approved
                        </Badge>
                      )}
                    </div>
                    <span className="text-[10px] text-[var(--brand-fg)]/40 flex items-center gap-1">
                      <Clock className="h-2.5 w-2.5" />
                      {fmtDate(review.createdAt)}
                    </span>
                  </div>
                  {/* Product name */}
                  {review.product && (
                    <div className="text-[11px] text-[var(--brand-primary)] mt-0.5">{review.product.name}</div>
                  )}
                  {/* Rating */}
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${i < review.rating ? 'text-[var(--brand-primary)]' : 'text-[var(--brand-fg)]/20'}`}
                        fill="currentColor"
                      />
                    ))}
                  </div>
                  {/* Title + comment */}
                  {review.title && (
                    <div className="text-sm font-medium text-[var(--brand-fg)] mt-1.5">{review.title}</div>
                  )}
                  {review.comment && (
                    <p className="text-xs text-[var(--brand-fg)]/65 mt-1 leading-relaxed">{review.comment}</p>
                  )}
                  {/* Helpful count */}
                  {review.helpful > 0 && (
                    <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      <ThumbsUp className="h-2.5 w-2.5" />
                      {review.helpful} helpful {review.helpful === 1 ? 'vote' : 'votes'}
                    </div>
                  )}
                  {/* Actions */}
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleApprove(review.id, review.approved)}
                      className={`h-7 border-[var(--brd)] bg-transparent ${review.approved ? 'hover:bg-amber-500/10' : 'hover:bg-emerald-500/10 hover:text-emerald-400'}`}
                    >
                      {review.approved ? (
                        <><X className="h-3 w-3 mr-1" /> Unapprove</>
                      ) : (
                        <><Check className="h-3 w-3 mr-1" /> Approve</>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => remove(review.id)}
                      className="h-7 border-[var(--brd)] bg-transparent hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
