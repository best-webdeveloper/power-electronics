'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type RecentProduct = {
  id: string
  name: string
  brand: string
  image: string | null
  price: string
  viewedAt: number
}

type RecentState = {
  items: RecentProduct[]
  hasHydrated: boolean
  add: (product: RecentProduct) => void
  clear: () => void
  setHasHydrated: (v: boolean) => void
}

const MAX_RECENT = 8

export const useRecentStore = create<RecentState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      add: (product) => {
        const items = get().items.filter((i) => i.id !== product.id)
        set({ items: [product, ...items].slice(0, MAX_RECENT) })
      },
      clear: () => set({ items: [] }),
      setHasHydrated: (v) => set({ hasHydrated: v }),
    }),
    {
      name: 'pe-recent',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true)
      },
    }
  )
)
