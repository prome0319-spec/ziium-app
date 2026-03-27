import { Suspense } from 'react'
import ProfileSummary from '@/components/profile/profile-summary'

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-5 py-6 text-white shadow-lg md:px-6 md:py-7">
        <p className="text-sm text-slate-300">내 정보</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          프로필
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-slate-300 md:text-base">
          기본 정보와 복무 상태를 한 화면에서 확인할 수 있습니다.
        </p>
      </section>

      <Suspense
        fallback={
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <p className="text-sm text-slate-500">프로필을 불러오는 중...</p>
          </section>
        }
      >
        <ProfileSummary />
      </Suspense>
    </div>
  )
}