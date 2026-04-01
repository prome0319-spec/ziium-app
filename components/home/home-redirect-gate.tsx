import { redirect } from 'next/navigation'
import { getCurrentUserProfile } from '@/lib/auth/guard'

export default async function HomeRedirectGate(): Promise<null> {
  const { user, profile } = await getCurrentUserProfile()

  if (!user || !profile) {
    redirect('/login')
  }

  if (!profile.onboarding_completed) {
    redirect('/onboarding')
  }

  redirect('/dashboard')

  return null
}