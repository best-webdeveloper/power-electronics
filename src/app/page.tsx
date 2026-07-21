import { getAllSettings, getSetting, getProducts, getFeaturedProducts, getVideos, getGallery, getCategories, getSections, getTestimonials, getFaqs } from '@/lib/settings'
import { SiteNav } from '@/components/site/site-nav'
import { Hero } from '@/components/site/hero'
import { Brands } from '@/components/site/brands'
import { About } from '@/components/site/about'
import { Products } from '@/components/site/products'
import { Videos } from '@/components/site/videos'
import { Gallery } from '@/components/site/gallery'
import { Combos } from '@/components/site/combos'
import { Contact } from '@/components/site/contact'
import { Testimonials } from '@/components/site/testimonials'
import { Faq } from '@/components/site/faq'
import { Newsletter } from '@/components/site/newsletter'
import { SiteFooter } from '@/components/site/site-footer'
import { ScrollProgress } from '@/components/site/scroll-progress'
import { BackToTop } from '@/components/site/back-to-top'
import { SectionDivider } from '@/components/site/section-divider'
import { CompareBar } from '@/components/site/compare-bar'
import { PageLoader } from '@/components/site/page-loader'
import { VisitTracker } from '@/components/site/visit-tracker'
import { WishlistButton } from '@/components/site/wishlist'
import { WishlistLoader } from '@/components/site/wishlist-loader'
import { CookieConsent } from '@/components/site/cookie-consent'
import { RecentlyViewed } from '@/components/site/recently-viewed'

// Force dynamic rendering so admin changes appear immediately on the homepage
export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function Home() {
  const [settings, allProducts, featured, videos, gallery, categories, sections, testimonials, faqs] = await Promise.all([
    getAllSettings(),
    getProducts(),
    getFeaturedProducts(),
    getVideos(),
    getGallery(),
    getCategories(),
    getSections(),
    getTestimonials(),
    getFaqs(),
  ])

  const s = (k: string, fb = '') => getSetting(settings, k, fb)

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Products', href: s('link.products', '#products') },
    { label: 'Deals', href: '#combos' },
    { label: 'About', href: s('link.about', '#about') },
    { label: 'Gallery', href: s('link.gallery', '#gallery') },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: s('link.contact', '#contact') },
  ]

  const footerLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: s('link.about', '#about') },
    { label: 'Products', href: s('link.products', '#products') },
    { label: 'Combo Deals', href: '#combos' },
    { label: 'Videos', href: s('link.videos', '#videos') },
    { label: 'Gallery', href: s('link.gallery', '#gallery') },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: s('link.contact', '#contact') },
  ]

  const heroStats = [
    { value: s('hero.stat1Value', '15+'), label: s('hero.stat1Label', 'Years') },
    { value: s('hero.stat2Value', '500+'), label: s('hero.stat2Label', 'Products') },
    { value: s('hero.stat3Value', '24/7'), label: s('hero.stat3Label', 'Support') },
  ]

  // Section visibility + order map
  const sectionMap = new Map(sections.map((sec) => [sec.key, { enabled: sec.enabled, order: sec.order }]))
  const show = (key: string) => sectionMap.get(key)?.enabled !== false

  // Parse combos from settings
  let combos: { name: string; price: string; items: string[]; badge: string; highlight: boolean }[] = []
  try {
    combos = JSON.parse(s('combos.items', '[]'))
  } catch {
    combos = []
  }

  // Brands list
  const brandsList = s('brands.list', 'Samsung,LG,Hisense,Lofratelli')
    .split(',')
    .map((b) => b.trim())
    .filter(Boolean)

  // Serialize for client components
  const serializableProducts = allProducts.map((p) => ({
    ...p,
    specs: p.specs || '[]',
    images: p.images.map((im) => ({ id: im.id, url: im.url, label: im.label, isMain: im.isMain, order: im.order })),
    category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug, order: p.category.order } : null,
  }))
  const serializableFeatured = featured.map((p) => ({
    ...p,
    specs: p.specs || '[]',
    images: p.images.map((im) => ({ id: im.id, url: im.url, label: im.label, isMain: im.isMain, order: im.order })),
    category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug, order: p.category.order } : null,
  }))
  const serializableCategories = categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, order: c.order }))
  const serializableVideos = videos.map((v) => ({ id: v.id, platform: v.platform, link: v.link, embedUrl: v.embedUrl, thumbnail: v.thumbnail, title: v.title, description: v.description, order: v.order, enabled: v.enabled }))
  const serializableGallery = gallery.map((g) => ({ id: g.id, url: g.url, caption: g.caption, order: g.order }))
  const serializableTestimonials = testimonials.map((t) => ({ id: t.id, name: t.name, role: t.role, message: t.message, rating: t.rating, avatar: t.avatar, order: t.order }))
  const serializableFaqs = faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, category: f.category, order: f.order }))

  // Dynamic middle sections — ordered by Section.order from CMS
  // Hero is always first, Footer is always last. These middle sections follow the CMS order.
  const middleSections: { key: string; order: number; render: () => React.ReactNode }[] = [
    {
      key: 'brands',
      order: sectionMap.get('brands')?.order ?? 1,
      render: () =>
        brandsList.length > 0 ? (
          <Brands
            eyebrow={s('brands.eyebrow', 'TRUSTED BRANDS')}
            title={s('brands.title', 'Premium Brands We Carry')}
            description={s('brands.description', '')}
            brands={brandsList}
          />
        ) : null,
    },
    {
      key: 'about',
      order: sectionMap.get('about')?.order ?? 2,
      render: () => (
        <>
          <About
            eyebrow={s('about.eyebrow', 'ABOUT POWER')}
            title={s('about.title', 'Your Trusted Partner in Modern Living')}
            aboutImage={s('brand.aboutImage', '/uploads/about.jpg')}
            story={s('about.story', '')}
            mission={s('about.mission', '')}
            vision={s('about.vision', '')}
            whyChoose={s('about.whyChoose', '')}
            experience={s('about.experience', '')}
            values={s('about.values', '')}
          />
          <SectionDivider variant="wave" />
        </>
      ),
    },
    {
      key: 'products',
      order: sectionMap.get('products')?.order ?? 3,
      render: () => (
        <Products
          eyebrow={s('products.eyebrow', 'FEATURED PRODUCTS')}
          title={s('products.title', 'Premium Appliances, Curated for You')}
          description={s('products.description', '')}
          viewMoreLabel={s('products.viewMore', 'View More Products')}
          featured={serializableFeatured}
          allProducts={serializableProducts}
          categories={serializableCategories}
          phone1={s('contact.phone1', '0939399090')}
          phone2={s('contact.phone2', '0962621313')}
          telegram={s('contact.telegram', '#')}
          mapsLink={s('contact.mapsLink', '#')}
        />
      ),
    },
    {
      key: 'combos',
      order: sectionMap.get('combos')?.order ?? 6,
      render: () =>
        combos.length > 0 ? (
          <>
            <SectionDivider variant="dots" />
            <Combos
              eyebrow={s('combos.eyebrow', 'EXCLUSIVE COMBO DEALS')}
              title={s('combos.title', 'Save More With Bundled Packages')}
              description={s('combos.description', '')}
              combos={combos}
              phone1={s('contact.phone1', '0939399090')}
            />
          </>
        ) : null,
    },
    {
      key: 'videos',
      order: sectionMap.get('videos')?.order ?? 4,
      render: () => (
        <>
          <SectionDivider variant="line" />
          <Videos
            eyebrow={s('videos.eyebrow', 'VIDEO SHOWCASE')}
            title={s('videos.title', 'See Our Products in Action')}
            description={s('videos.description', '')}
            viewMoreLabel={s('videos.viewMore', 'View More Videos')}
            videos={serializableVideos}
          />
        </>
      ),
    },
    {
      key: 'gallery',
      order: sectionMap.get('gallery')?.order ?? 5,
      render: () => (
        <>
          <SectionDivider variant="dots" />
          <Gallery
            eyebrow={s('gallery.eyebrow', 'GALLERY')}
            title={s('gallery.title', 'Inside Our Showroom')}
            description={s('gallery.description', '')}
            viewMoreLabel={s('gallery.viewMore', 'View More Gallery')}
            items={serializableGallery}
          />
        </>
      ),
    },
    {
      key: 'testimonials',
      order: sectionMap.get('testimonials')?.order ?? 8,
      render: () =>
        serializableTestimonials.length > 0 ? (
          <>
            <SectionDivider variant="wave" />
            <Testimonials
              eyebrow={s('testimonials.eyebrow', 'CUSTOMER STORIES')}
              title={s('testimonials.title', 'Trusted by Homes & Businesses')}
              description={s('testimonials.description', '')}
              items={serializableTestimonials}
            />
          </>
        ) : null,
    },
    {
      key: 'faq',
      order: sectionMap.get('faq')?.order ?? 9,
      render: () =>
        serializableFaqs.length > 0 ? (
          <>
            <SectionDivider variant="line" />
            <Faq
              eyebrow={s('faq.eyebrow', 'QUESTIONS & ANSWERS')}
              title={s('faq.title', 'Frequently Asked Questions')}
              description={s('faq.description', '')}
              items={serializableFaqs}
              contactText={s('faq.contactText', 'Still have questions? Call us or send a message.')}
              phone1={s('contact.phone1', '0939399090')}
            />
          </>
        ) : null,
    },
    {
      key: 'contact',
      order: sectionMap.get('contact')?.order ?? 7,
      render: () => (
        <>
          <Newsletter
            title={s('newsletter.title', 'Get Exclusive Deals & New Arrivals')}
            description={s('newsletter.description', 'Join our newsletter for combo deals, seasonal offers, and product launches.')}
          />
          <SectionDivider variant="dots" />
          <Contact
            eyebrow={s('contact.eyebrow', 'CONTACT')}
            title={s('contact.title', 'Get in Touch')}
            description={s('contact.description', '')}
            phone1={s('contact.phone1', '0939399090')}
            phone2={s('contact.phone2', '0962621313')}
            email={s('contact.email', 'info@powerelectronics.et')}
            telegram={s('contact.telegram', '#')}
            address={s('contact.address', '')}
            mapsLink={s('contact.mapsLink', '#')}
            hoursWeek={s('contact.hoursWeek', '')}
            hoursSunday={s('contact.hoursSunday', '')}
          />
        </>
      ),
    },
  ]

  // Sort middle sections by their CMS order, filter by visibility
  const orderedMiddle = middleSections
    .filter((sec) => show(sec.key))
    .sort((a, b) => a.order - b.order)

  return (
    <div className="relative min-h-screen flex flex-col">
      <PageLoader />
      <ScrollProgress />
      <SiteNav
        brandName={s('brand.name', 'Power Electronics')}
        logo={s('brand.logo', '/uploads/logo.jpg')}
        phone1={s('contact.phone1', '0939399090')}
        links={navLinks}
      />

      <main className="flex-1">
        {show('hero') && (
          <Hero
            eyebrow={s('hero.eyebrow', 'PREMIUM ELECTRONICS')}
            title={s('hero.title', 'Powering Better Technology')}
            description={s('hero.description', '')}
            buttonPrimary={s('hero.buttonPrimary', 'Explore Products')}
            buttonSecondary={s('hero.buttonSecondary', 'Contact Us')}
            heroImage={s('brand.heroImage', '/uploads/hero-product.jpg')}
            exploreHref={s('link.explore', '#products')}
            contactHref={s('link.contact', '#contact')}
            stats={heroStats}
            badge={s('hero.badge', 'Trusted Technology')}
            badge2={s('hero.badge2', 'Quality Certified')}
            imageSize={Number(s('hero.imageSize', '24')) || 24}
            imageOffsetY={Number(s('hero.imageOffsetY', '0')) || 0}
          />
        )}

        {orderedMiddle.map((sec) => (
          <div key={sec.key}>{sec.render()}</div>
        ))}

        {/* Recently viewed — client component, scrolls to products on click */}
        <RecentlyViewed products={serializableProducts} />
      </main>

      {show('footer') && (
        <SiteFooter
          brandName={s('brand.name', 'Power Electronics')}
          tagline={s('footer.tagline', 'Built for Quality')}
          copyright={s('footer.copyright', '© 2024 Power Electronics')}
          installText={s('footer.installText', 'Install our app for a faster, app-like experience.')}
          logo={s('brand.logo', '/uploads/logo.jpg')}
          phone1={s('contact.phone1', '0939399090')}
          phone2={s('contact.phone2', '0962621313')}
          telegram={s('contact.telegram', '#')}
          address={s('contact.address', '')}
          mapsLink={s('contact.mapsLink', '#')}
          social={{
            tiktok: s('social.tiktok', '#'),
            instagram: s('social.instagram', '#'),
            facebook: s('social.facebook', '#'),
          }}
          links={footerLinks}
        />
      )}

      <BackToTop />
      <CompareBar />
      <WishlistButton />
      <VisitTracker />
      <WishlistLoader products={serializableProducts.map((p) => ({ id: p.id, name: p.name, brand: p.brand, images: p.images, price: p.price }))} />
      <CookieConsent />
    </div>
  )
}
