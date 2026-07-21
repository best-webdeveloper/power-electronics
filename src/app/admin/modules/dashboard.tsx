'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Package, Mail, Video, Images, Star, HelpCircle, FolderTree, Image as ImageIcon, TrendingUp, Clock, ArrowUpRight, Eye, Activity, BarChart3 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

type Stats = {
  products: number
  featured: number
  categories: number
  videos: number
  gallery: number
  testimonials: number
  faqs: number
  media: number
  messages: number
  unreadMessages: number
}

type Analytics = {
  total: number
  today: number
  daily: { date: string; count: number }[]
  topPaths: { path: string; count: number }[]
}

type RecentMessage = {
  name: string
  phone: string
  message: string
  product: string
  at: string
}

type NavKey = string

export function DashboardModule({ onNavigate }: { onNavigate: (key: NavKey) => void }) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [recent, setRecent] = useState<RecentMessage[]>([])
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [productsRes, categoriesRes, videosRes, galleryRes, testimonialsRes, faqsRes, mediaRes, messagesRes, analyticsRes] = await Promise.all([
          fetch('/api/admin/products'),
          fetch('/api/admin/categories'),
          fetch('/api/admin/videos'),
          fetch('/api/admin/gallery'),
          fetch('/api/admin/testimonials'),
          fetch('/api/admin/faqs'),
          fetch('/api/admin/media'),
          fetch('/api/admin/contact-log'),
          fetch('/api/admin/analytics'),
        ])
        const productsData = productsRes.ok ? await productsRes.json() : []
        const categoriesData = categoriesRes.ok ? await categoriesRes.json() : []
        const videosData = videosRes.ok ? await videosRes.json() : []
        const galleryData = galleryRes.ok ? await galleryRes.json() : []
        const testimonialsData = testimonialsRes.ok ? await testimonialsRes.json() : []
        const faqsData = faqsRes.ok ? await faqsRes.json() : []
        const mediaData = mediaRes.ok ? await mediaRes.json() : []
        const messagesData = messagesRes.ok ? await messagesRes.json() : []

        // Normalize — some APIs return {key:[...]}, others return [...]
        const products = Array.isArray(productsData) ? productsData : (productsData.products || [])
        const categories = Array.isArray(categoriesData) ? categoriesData : (categoriesData.categories || [])
        const videos = Array.isArray(videosData) ? videosData : (videosData.videos || [])
        const gallery = Array.isArray(galleryData) ? galleryData : (galleryData.items || galleryData.gallery || [])
        const testimonials = Array.isArray(testimonialsData) ? testimonialsData : (testimonialsData.testimonials || [])
        const faqs = Array.isArray(faqsData) ? faqsData : (faqsData.faqs || [])
        const media = Array.isArray(mediaData) ? mediaData : (mediaData.items || [])
        const messages = Array.isArray(messagesData) ? messagesData : (messagesData.messages || [])

        setStats({
          products: products.length,
          featured: products.filter((p: any) => p.featured).length,
          categories: categories.length,
          videos: videos.length,
          gallery: gallery.length,
          testimonials: testimonials.length,
          faqs: faqs.length,
          media: media.length,
          messages: messages.length,
          unreadMessages: messages.length,
        })
        setRecent(messages.slice(0, 4))
        if (analyticsRes.ok) {
          setAnalytics(await analyticsRes.json())
        }
      } catch {
        /* ignore */
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const statCards = [
    { label: 'Products', value: stats?.products ?? 0, sub: `${stats?.featured ?? 0} featured`, icon: Package, color: 'from-amber-500/20 to-amber-500/5', key: 'products' },
    { label: 'Messages', value: stats?.messages ?? 0, sub: stats?.messages ? 'new inquiries' : 'all caught up', icon: Mail, color: 'from-blue-500/20 to-blue-500/5', key: 'messages' },
    { label: 'Videos', value: stats?.videos ?? 0, sub: 'TikTok + Instagram', icon: Video, color: 'from-pink-500/20 to-pink-500/5', key: 'videos' },
    { label: 'Gallery', value: stats?.gallery ?? 0, sub: 'images', icon: Images, color: 'from-purple-500/20 to-purple-500/5', key: 'gallery' },
    { label: 'Testimonials', value: stats?.testimonials ?? 0, sub: 'customer stories', icon: Star, color: 'from-yellow-500/20 to-yellow-500/5', key: 'testimonials' },
    { label: 'FAQs', value: stats?.faqs ?? 0, sub: 'questions', icon: HelpCircle, color: 'from-green-500/20 to-green-500/5', key: 'faqs' },
    { label: 'Categories', value: stats?.categories ?? 0, sub: 'product groups', icon: FolderTree, color: 'from-teal-500/20 to-teal-500/5', key: 'categories' },
    { label: 'Media Items', value: stats?.media ?? 0, sub: 'in library', icon: ImageIcon, color: 'from-orange-500/20 to-orange-500/5', key: 'media' },
  ]

  function formatTime(iso: string) {
    const d = new Date(iso)
    const now = new Date()
    const diff = (now.getTime() - d.getTime()) / 1000
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return d.toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl glass-strong p-6 sm:p-8"
      >
        <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-[var(--brand-primary)]/15 blur-3xl" />
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-bold brand-grad-text">Welcome back 👋</h2>
            <p className="mt-1 text-sm text-[var(--brand-fg)]/60">
              Here's what's happening with your Power Electronics website.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="glass rounded-full px-4 py-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-soft-pulse" />
              <span className="text-xs font-medium text-[var(--brand-fg)]/70">Site Live</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.button
            key={card.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * i }}
            onClick={() => onNavigate(card.key)}
            className="group text-left"
          >
            <Card className={`glass relative overflow-hidden p-5 h-full hover:bg-white/8 transition cursor-pointer border-white/10`}>
              <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-50`} />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl glass flex items-center justify-center text-[var(--brand-primary)]">
                    <card.icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[var(--brand-fg)]/30 group-hover:text-[var(--brand-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </div>
                <div className="text-3xl font-bold text-[var(--brand-fg)]">
                  {loading ? '—' : card.value}
                </div>
                <div className="text-sm font-medium text-[var(--brand-fg)]/70 mt-0.5">{card.label}</div>
                <div className="text-[11px] text-[var(--brand-fg)]/40 mt-1">{card.sub}</div>
              </div>
            </Card>
          </motion.button>
        ))}
      </div>

      {/* Analytics chart */}
      {analytics && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="glass p-5">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[var(--brand-primary)]" />
                <h3 className="font-semibold text-[var(--brand-fg)]">Visit Analytics</h3>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-[var(--brand-fg)]/60">
                  <Eye className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
                  {analytics.total} total
                </span>
                <span className="flex items-center gap-1.5 text-[var(--brand-fg)]/60">
                  <Activity className="h-3.5 w-3.5 text-emerald-400" />
                  {analytics.today} today
                </span>
              </div>
            </div>

            {/* Bar chart */}
            <div className="flex items-end justify-between gap-2 h-32 mb-4">
              {analytics.daily.map((d, i) => {
                const max = Math.max(...analytics.daily.map((x) => x.count), 1)
                const height = (d.count / max) * 100
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <div className="relative w-full flex-1 flex items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: 0.5 + i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full rounded-t-lg bg-gradient-to-t from-[var(--brand-primary)]/40 to-[var(--brand-primary)] relative group cursor-default"
                      >
                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[var(--brand-primary)] opacity-0 group-hover:opacity-100 transition">
                          {d.count}
                        </span>
                      </motion.div>
                    </div>
                    <span className="text-[10px] text-[var(--brand-fg)]/40 font-medium">{d.date}</span>
                  </div>
                )
              })}
            </div>

            {/* Top paths */}
            {analytics.topPaths.length > 0 && (
              <div className="pt-4 border-t border-white/10">
                <div className="text-[10px] uppercase tracking-wider font-semibold text-[var(--brand-fg)]/40 mb-2">Top Pages</div>
                <div className="space-y-1.5">
                  {analytics.topPaths.map((p, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-[var(--brand-fg)]/70 font-mono">{p.path}</span>
                      <span className="text-[var(--brand-primary)] font-semibold">{p.count} visits</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </motion.div>
      )}

      {/* Recent messages + quick actions */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Recent messages */}
        <Card className="glass p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[var(--brand-primary)]" />
              <h3 className="font-semibold text-[var(--brand-fg)]">Recent Messages</h3>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onNavigate('messages')} className="text-[var(--brand-primary)] hover:bg-white/5 text-xs">
              View all
            </Button>
          </div>
          {recent.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--brand-fg)]/40">
              <Mail className="h-8 w-8 mx-auto mb-2 opacity-40" />
              No messages yet
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/5 transition cursor-pointer"
                  onClick={() => onNavigate('messages')}
                >
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] flex items-center justify-center text-xs font-bold text-[var(--brand-primary-foreground,#0a0a0b)] shrink-0">
                    {msg.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-[var(--brand-fg)]">{msg.name}</span>
                      <span className="text-[10px] text-[var(--brand-fg)]/40 flex items-center gap-1 shrink-0">
                        <Clock className="h-2.5 w-2.5" />
                        {formatTime(msg.at)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--brand-fg)]/55 line-clamp-1 mt-0.5">{msg.message}</p>
                    {msg.product && (
                      <Badge variant="secondary" className="text-[9px] mt-1 h-4">{msg.product}</Badge>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Card>

        {/* Quick actions */}
        <Card className="glass p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-[var(--brand-primary)]" />
            <h3 className="font-semibold text-[var(--brand-fg)]">Quick Actions</h3>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Add Product', key: 'products', icon: Package },
              { label: 'Add Video', key: 'videos', icon: Video },
              { label: 'Add Testimonial', key: 'testimonials', icon: Star },
              { label: 'Add FAQ', key: 'faqs', icon: HelpCircle },
              { label: 'Edit Text', key: 'text', icon: FolderTree },
              { label: 'Change Colors', key: 'color', icon: ImageIcon },
            ].map((action) => (
              <button
                key={action.key}
                onClick={() => onNavigate(action.key)}
                className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition text-left group"
              >
                <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center text-[var(--brand-primary)] group-hover:scale-110 transition">
                  <action.icon className="h-4 w-4" />
                </div>
                <span className="text-sm text-[var(--brand-fg)]/70 group-hover:text-[var(--brand-fg)] transition">{action.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--brand-fg)]/30 ml-auto group-hover:text-[var(--brand-primary)] transition" />
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
