import { createClient } from '@/lib/supabase/server'
import { calculateServiceStatus } from '@/lib/utils/service-status'

export default async function MyServiceStatusCard() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
          내 복무 상태
        </h2>
        <p className="text-sm text-slate-500">
          로그인 정보를 확인할 수 없습니다.
        </p>
      </section>
    )
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('name, member_type, enlist_date, discharge_date, unit_name')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
          내 복무 상태
        </h2>
        <p className="text-sm text-slate-500">
          프로필 정보를 불러오지 못했습니다.
        </p>
      </section>
    )
  }

  if (profile.member_type !== 'soldier') {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
          내 상태
        </h2>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
            사용자 유형
          </p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            지음이(일반 청년)
          </p>
          <p className="mt-2 text-sm text-slate-500">
            군 복무 정보는 표시되지 않습니다.
          </p>
        </div>
      </section>
    )
  }

  const status = calculateServiceStatus(
    profile.enlist_date,
    profile.discharge_date
  )

  if (!status) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
          내 복무 상태
        </h2>
        <p className="text-sm text-slate-500">
          입대일 또는 전역일 정보가 아직 없습니다.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900 md:text-lg">
            내 복무 상태
          </h2>
          <p className="mt-1 text-sm text-slate-500">{profile.name}</p>
        </div>

        <div className="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
          {status.progress}%
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-900 px-4 py-5 text-white">
          <p className="text-xs uppercase tracking-wide text-slate-300">
            전역까지
          </p>
          <p className="mt-2 text-3xl font-bold">D-{status.remainingDays}</p>
          <p className="mt-2 text-sm text-slate-300">
            전체 복무 진행률 {status.progress}%
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-slate-500">진행률</span>
            <span className="font-semibold text-slate-900">
              {status.progress}%
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-3 rounded-full bg-slate-900"
              style={{ width: `${status.progress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-xs text-slate-500">입대일</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {profile.enlist_date ?? '-'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-xs text-slate-500">전역일</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {profile.discharge_date ?? '-'}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
          <p className="text-xs text-slate-500">부대</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {profile.unit_name || '미입력'}
          </p>
        </div>
      </div>
    </section>
  )
}