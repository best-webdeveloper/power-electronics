import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  return new PrismaClient({
    log: ['error', 'warn'],
  })
}

// In development, verify the cached client has all expected models.
// If the schema was updated (new models added), the cached client singleton
// will be stale, so we recreate it.
function getClient(): PrismaClient {
  if (globalForPrisma.prisma) {
    try {
      // Accessing the property triggers the getter; if model is missing it returns undefined
      const hasTestimonial = (globalForPrisma.prisma as any).testimonial !== undefined
      const hasFaq = (globalForPrisma.prisma as any).faq !== undefined
      if (hasTestimonial && hasFaq) {
        return globalForPrisma.prisma
      }
    } catch {
      // fall through to create new
    }
  }
  const fresh = createPrismaClient()
  globalForPrisma.prisma = fresh
  return fresh
}

export const db = getClient()
