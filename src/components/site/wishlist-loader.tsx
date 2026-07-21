'use client'

import { useEffect } from 'react'
import { useWishlistStore } from '@/lib/wishlist-store'

type WishlistProduct = {
  id: string
  name: string
  brand: string
  images: { url: string; isMain: boolean }[]
  price: string
}

export function WishlistLoader({ products }: { products: WishlistProduct[] }) {
  const { items, toggle } = useWishlistStore()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const wishlistParam = params.get('wishlist')
    if (!wishlistParam) return

    const ids = wishlistParam.split(',').filter(Boolean)
    if (ids.length === 0) return

    // Add products that aren't already in the wishlist
    let added = 0
    ids.forEach((id) => {
      const exists = items.some((i) => i.id === id)
      if (!exists) {
        const product = products.find((p) => p.id === id)
        if (product) {
          toggle({
            id: product.id,
            name: product.name,
            brand: product.brand,
            image: product.images.find((im) => im.isMain)?.url || product.images[0]?.url || null,
            price: product.price,
          })
          added++
        }
      }
    })

    // Clean the URL
    const url = new URL(window.location.href)
    url.searchParams.delete('wishlist')
    window.history.replaceState({}, document.title, url.toString())
  }, [products, items, toggle])

  return null
}
