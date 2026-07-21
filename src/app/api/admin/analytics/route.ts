import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/admin-auth'

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Total visits
  const total = await db.visit.count()

  // Visits in last 7 days (daily breakdown)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const recentVisits = await db.visit.findMany({
    where: { createdAt: { gte: sevenDaysAgo } },
    select: { day: true, path: true },
  })

  // Aggregate by day
  const byDay: Record<string, number> = {}
  const today = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    byDay[key] = 0
  }
  recentVisits.forEach((v) => {
    if (byDay[v.day] !== undefined) {
      byDay[v.day]++
    }
  })

  const dailyData = Object.entries(byDay).map(([date, count]) => ({
    date: date.slice(5), // MM-DD
    count,
  }))

  // Top paths
  const allVisits = await db.visit.findMany({ select: { path: true } })
  const pathCounts: Record<string, number> = {}
  allVisits.forEach((v) => {
    pathCounts[v.path] = (pathCounts[v.path] || 0) + 1
  })
  const topPaths = Object.entries(pathCounts)
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Today's visits
  const todayStr = today.toISOString().slice(0, 10)
  const todayCount = await db.visit.count({ where: { day: todayStr } })

  return NextResponse.json({
    total,
    today: todayCount,
    daily: dailyData,
    topPaths,
  })
}
