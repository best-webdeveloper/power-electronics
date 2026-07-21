'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type CompareProduct = {
  id: string
  name: string
  brand: string
  price: string
  image: string | null
  specs: { label: string; value: string }[]
  category: string | null
  available: boolean
}

type CompareState = {
  items: CompareProduct[]
  isOpen: boolean
  toggle: (product: CompareProduct) => void
  remove: (id: string) => void
  clear: () => void
  open: () => void
  close: () => void
}

const MAX_COMPARE = 3

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      toggle: (product) => {
        const items = get().items
        const exists = items.find((i) => i.id === product.id)
        if (exists) {
          set({ items: items.filter((i) => i.id !== product.id) })
        } else if (items.length < MAX_COMPARE) {
          set({ items: [...items, product], isOpen: true })
        }
      },
      remove: (id) => {
        const items = get().items.filter((i) => i.id !== id)
        set({ items, isOpen: items.length > 0 ? get().isOpen : false })
      },
      clear: () => set({ items: [], isOpen: false }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    { name: 'pe-compare' }
  )
)

export const MAX_COMPARE_COUNT = MAX_COMPARE
