export type Spec = { label: string; value: string }

export type ProductImage = {
  id: string
  url: string
  label: string
  isMain: boolean
  order: number
}

export type Category = {
  id: string
  name: string
  slug: string
  order: number
}

export type Product = {
  id: string
  name: string
  brand: string
  model: string
  categoryId: string | null
  category: Category | null
  featured: boolean
  available: boolean
  description: string
  specs: string
  price: string
  order: number
  images: ProductImage[]
}

export type Video = {
  id: string
  platform: string
  link: string
  embedUrl: string
  thumbnail: string
  title: string
  description: string
  order: number
  enabled: boolean
}

export type GalleryItem = {
  id: string
  url: string
  caption: string
  order: number
}

export type SectionConfig = {
  id: string
  key: string
  label: string
  enabled: boolean
  order: number
}

export type SiteData = {
  settings: Record<string, string>
  products: Product[]
  featuredProducts: Product[]
  videos: Video[]
  gallery: GalleryItem[]
  categories: Category[]
  sections: SectionConfig[]
}
