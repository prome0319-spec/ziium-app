import { Suspense } from 'react'
import HomeRedirectGate from '@/components/home/home-redirect-gate'

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 px-4 py-10">
          <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
            홈 화면을 불러오는 중...
          </div>
        </main>
      }
    >
      <HomeRedirectGate />
    </Suspense>
  )
}