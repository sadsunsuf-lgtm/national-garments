import { getServerSession } from '@/lib/session'
import { SiteHeaderClient, type HeaderUser } from './site-header-client'

export async function SiteHeader() {
  const session = await getServerSession()
  const user: HeaderUser | null = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? 'Customer',
        email: session.user.email ?? '',
        role: session.user.role ?? 'CUSTOMER',
      }
    : null

  return <SiteHeaderClient user={user} />
}
