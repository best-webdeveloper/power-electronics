'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from '@/components/ui/sheet'
import { Toaster as Sonner } from '@/components/ui/sonner'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Video,
  Images,
  ArrowUpDown,
  Phone,
  Image as ImageIcon,
  Mail,
  Type,
  Palette,
  CaseSensitive,
  SquareStack,
  Sparkles,
  ListChecks,
  MessageSquareQuote,
  HelpCircle,
  Star,
  Maximize,
  Link as LinkIcon,
  Search,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Menu,
  Download,
  Tags,
} from 'lucide-react'

import { ProductsModule } from './modules/products'
import { CategoriesModule } from './modules/categories'
import { VideosModule } from './modules/videos'
import { GalleryModule } from './modules/gallery'
import { OrdersModule } from './modules/orders'
import { ContactInfoModule } from './modules/contact-info'
import { MediaModule } from './modules/media'
import { MessagesModule } from './modules/messages'
import { TextModule } from './modules/text'
import { ColorModule } from './modules/color'
import { TypographyModule } from './modules/typography'
import { LayoutModule } from './modules/layout'
import { AnimationModule } from './modules/animation'
import { SectionsModule } from './modules/sections'
import { LinksModule } from './modules/links'
import { SeoModule } from './modules/seo'
import { SecurityModule } from './modules/security'
import { TestimonialsModule } from './modules/testimonials'
import { FaqsModule } from './modules/faqs'
import { DashboardModule } from './modules/dashboard'
import { ReviewsModule } from './modules/reviews'
import { HeroImageModule } from './modules/hero-image'
import { CombosModule } from './modules/combos'

type NavKey =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'videos'
  | 'gallery'
  | 'combos'
  | 'orders'
  | 'contact'
  | 'media'
  | 'messages'
  | 'testimonials'
  | 'faqs'
  | 'reviews'
  | 'heroImage'
  | 'text'
  | 'color'
  | 'typography'
  | 'layout'
  | 'animation'
  | 'sections'
  | 'links'
  | 'seo'
  | 'security'

type NavItem = { key: NavKey; label: string; icon: React.ComponentType<{ className?: string }> }

const generalNav: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'products', label: 'Products', icon: Package },
  { key: 'categories', label: 'Categories', icon: FolderTree },
  { key: 'videos', label: 'Videos', icon: Video },
  { key: 'gallery', label: 'Gallery', icon: Images },
  { key: 'combos', label: 'Combo Deals', icon: Tags },
  { key: 'orders', label: 'Orders & Arrangement', icon: ArrowUpDown },
  { key: 'contact', label: 'Contact Information', icon: Phone },
  { key: 'media', label: 'Media Library', icon: ImageIcon },
  { key: 'messages', label: 'Messages', icon: Mail },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { key: 'faqs', label: 'FAQs', icon: HelpCircle },
  { key: 'reviews', label: 'Reviews', icon: Star },
]

const advancedNav: NavItem[] = [
  { key: 'text', label: 'Text Management', icon: Type },
  { key: 'heroImage', label: 'Hero Image', icon: Maximize },
  { key: 'color', label: 'Color System', icon: Palette },
  { key: 'typography', label: 'Typography', icon: CaseSensitive },
  { key: 'layout', label: 'Layout Control', icon: SquareStack },
  { key: 'animation', label: 'Animation Control', icon: Sparkles },
  { key: 'sections', label: 'Section Manager', icon: ListChecks },
  { key: 'links', label: 'Link Manager', icon: LinkIcon },
  { key: 'seo', label: 'SEO', icon: Search },
  { key: 'security', label: 'Security', icon: ShieldCheck },
]

const allNav = [...generalNav, ...advancedNav]

export function AdminCMS() {
  const [active, setActive] = useState<NavKey>('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)

  async function logout() {
    setLoggingOut(true)
    await fetch('/api/admin/login', { method: 'DELETE' })
    setLoggingOut(false)
    router.refresh()
  }

  const current = allNav.find((n) => n.key === active)

  function renderPanel() {
    switch (active) {
      case 'dashboard': return <DashboardModule onNavigate={setActive} />
      case 'products': return <ProductsModule />
      case 'categories': return <CategoriesModule />
      case 'videos': return <VideosModule />
      case 'gallery': return <GalleryModule />
      case 'combos': return <CombosModule />
      case 'orders': return <OrdersModule />
      case 'contact': return <ContactInfoModule />
      case 'media': return <MediaModule />
      case 'messages': return <MessagesModule />
      case 'testimonials': return <TestimonialsModule />
      case 'faqs': return <FaqsModule />
      case 'reviews': return <ReviewsModule />
      case 'text': return <TextModule />
      case 'heroImage': return <HeroImageModule />
      case 'color': return <ColorModule />
      case 'typography': return <TypographyModule />
      case 'layout': return <LayoutModule />
      case 'animation': return <AnimationModule />
      case 'sections': return <SectionsModule />
      case 'links': return <LinksModule />
      case 'seo': return <SeoModule />
      case 'security': return <SecurityModule />
      default: return null
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-grid">
      <Sonner position="top-right" richColors closeButton theme="dark" />

      {/* Top bar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[var(--brd)] bg-[var(--brand-bg)]/85 backdrop-blur-xl flex items-center gap-3 px-4 lg:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden text-[var(--brand-fg)]/80">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0 bg-[var(--brand-card)] border-[var(--brd)]">
            <SheetHeader className="px-4 py-4 border-b border-[var(--brd)]">
              <SheetTitle className="brand-grad-text text-lg">POWER ELECTRONICS</SheetTitle>
              <p className="text-xs text-[var(--brand-fg)]/50">Content Management System</p>
            </SheetHeader>
            <div className="overflow-y-auto max-h-[calc(100vh-100px)]">
              <NavList active={active} onPick={() => setMobileOpen(false)} onSelect={setActive} />
            </div>
          </SheetContent>
        </Sheet>

        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-[var(--brand-primary)]/15 border border-[var(--brand-primary)]/30 flex items-center justify-center brand-glow">
            <LayoutDashboard className="h-5 w-5 text-[var(--brand-primary)]" />
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold tracking-tight brand-grad-text leading-none">
              POWER ELECTRONICS CMS
            </div>
            <div className="text-[11px] text-[var(--brand-fg)]/40 mt-0.5">
              {current?.label}
            </div>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Hidden source code download button */}
          <a
            href="/api/admin/download-source"
            download
            className="hidden sm:inline-flex items-center justify-center h-8 w-8 rounded-md text-[var(--brand-fg)]/20 hover:text-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/10 transition"
            title="Download Source Code"
            aria-label="Download Source Code"
          >
            <Download className="h-3.5 w-3.5" />
          </a>
          <Button asChild variant="outline" size="sm" className="border-[var(--brd)] bg-transparent hover:bg-[var(--brand-card)]">
            <a href="/" target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">View Site</span>
            </a>
          </Button>
          <Button
            onClick={logout}
            disabled={loggingOut}
            variant="outline"
            size="sm"
            className="border-[var(--brd)] bg-transparent hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40"
          >
            <LogOut className="h-4 w-4 mr-1" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex w-72 shrink-0 border-r border-[var(--brd)] bg-[var(--brand-card)]/40 flex-col">
          <div className="flex-1 overflow-y-auto pe-0.5">
            <NavList active={active} onSelect={setActive} />
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--brand-fg)]">
                {current?.label}
              </h1>
              <p className="text-sm text-[var(--brand-fg)]/50 mt-1">
                Manage your {current?.label.toLowerCase()} content.
              </p>
            </div>
            {renderPanel()}
          </div>
        </main>
      </div>
    </div>
  )
}

function NavButton({
  item,
  active,
  onClick,
}: {
  item: NavItem
  active: boolean
  onClick: () => void
}) {
  const Icon = item.icon
  return (
    <button
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all w-full text-left ${
        active
          ? 'bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] border border-[var(--brand-primary)]/30'
          : 'text-[var(--brand-fg)]/70 hover:text-[var(--brand-fg)] hover:bg-[var(--brand-card)]/70 border border-transparent'
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="truncate">{item.label}</span>
    </button>
  )
}

function NavList({
  active,
  onSelect,
  onPick,
}: {
  active: NavKey
  onSelect: (k: NavKey) => void
  onPick?: () => void
}) {
  return (
    <nav className="flex flex-col gap-1 p-3">
      <div className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-fg)]/40">
        General Settings
      </div>
      {generalNav.map((item) => (
        <NavButton
          key={item.key}
          item={item}
          active={active === item.key}
          onClick={() => {
            onSelect(item.key)
            onPick?.()
          }}
        />
      ))}
      <div className="px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-wider text-[var(--brand-fg)]/40">
        Advanced Settings
      </div>
      {advancedNav.map((item) => (
        <NavButton
          key={item.key}
          item={item}
          active={active === item.key}
          onClick={() => {
            onSelect(item.key)
            onPick?.()
          }}
        />
      ))}
    </nav>
  )
}
