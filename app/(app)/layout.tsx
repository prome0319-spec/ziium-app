import { Suspense } from 'react'
import AppGate from '@/components/layout/app-gate'

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<main className="p-6">페이지를 불러오는 중...</main>}>
      <AppGate>{children}</AppGate>
    </Suspense>
  )
}