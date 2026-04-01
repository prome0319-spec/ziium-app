import { Suspense } from 'react'
import OnboardingGate from '@/components/onboarding/onboarding-gate'

export default function OnboardingPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-6 py-8 text-white shadow-lg md:px-8 md:py-10">
          <p className="text-sm font-medium text-slate-300">첫 설정</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            온보딩
          </h1>
          <p className="mt-4 text-sm leading-6 text-slate-300 md:text-base">
            서비스 이용을 위해 기본 정보를 먼저 입력해주세요.
            <br />
            입력한 정보는 대시보드, 프로필, 캘린더에 반영됩니다.
          </p>

          <div className="mt-8 space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
              <p className="text-sm font-semibold">1. 기본 정보 입력</p>
              <p className="mt-1 text-xs text-slate-300">
                이름, 생년월일을 등록합니다.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
              <p className="text-sm font-semibold">2. 사용자 유형 선택</p>
              <p className="mt-1 text-xs text-slate-300">
                군지음이 / 지음이를 선택합니다.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
              <p className="text-sm font-semibold">3. 바로 시작</p>
              <p className="mt-1 text-xs text-slate-300">
                저장이 끝나면 대시보드로 이동합니다.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-6">
            <p className="text-sm font-medium text-slate-500">기본 정보 등록</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
              시작하기 전에 입력해주세요
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              입력한 정보는 이후에도 관리자 페이지에서 수정할 수 있습니다.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
                온보딩 정보를 불러오는 중...
              </div>
            }
          >
            <OnboardingGate />
          </Suspense>
        </section>
      </div>
    </main>
  )
}