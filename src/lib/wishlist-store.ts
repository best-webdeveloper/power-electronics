'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type WishlistProduct = {
  id: string
  name: string
  brand: string
  image: string | null
  price: string
}

type WishlistState = {
  items: WishlistProduct[]
  toggle: (product: WishlistProduct) => void
  remove: (id: string) => void
  clear: () => void
  has: (id: string) => boolean
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (product) => {
        const items = get().items
        const exists = items.find((i) => i.id === product.id)
        if (exists) {
          set({ items: items.filter((i) => i.id !== product.id) })
        } else {
          set({ items: [...items, product] })
        }
      },
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
      has: (id) => get().items.some((i) => i.id === id),
    }),
    { name: 'pe-wishlist' }
  )
)
