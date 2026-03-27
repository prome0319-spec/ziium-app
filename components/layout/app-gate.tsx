import { requireAppUser } from '@/lib/auth/guard'
import AppShell from '@/components/layout/app-shell'

export default async function AppGate({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAppUser()

  return <AppShell>{children}</AppShell>
}