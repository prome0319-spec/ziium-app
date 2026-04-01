import type { ReactNode } from 'react'
import { requireOnboardingUser } from '@/lib/auth/guard'

interface OnboardingGateProps {
  children: ReactNode
}

export default async function OnboardingGate({
  children,
}: OnboardingGateProps) {
  await requireOnboardingUser()
  return <>{children}</>
}