import { requireAdmin } from '@/lib/admin-auth'
import { AdminLogin } from './login-form'
import { AdminCMS } from './cms'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const authed = await requireAdmin()
  if (!authed) return <AdminLogin />
  return <AdminCMS />
}
