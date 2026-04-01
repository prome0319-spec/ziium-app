import { Suspense } from 'react'
import OnboardingGate from '@/components/onboarding/onboarding-gate'

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<main className="p-6">온보딩 화면을 불러오는 중...</main>}>
      <OnboardingGate>{children}</OnboardingGate>
    </Suspense>
  )
}