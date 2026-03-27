import { createClient } from '@/lib/supabase/server'
import { calculateServiceStatus } from '@/lib/utils/service-status'

export default async function ProfileSummary() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">로그인 정보를 확인할 수 없습니다.</p>
      </section>
    )
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(
      'name, birth_date, role, member_type, enlist_date, discharge_date, unit_name, avatar_url, pm_group_id'
    )
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">프로필 정보를 불러오지 못했습니다.</p>
      </section>
    )
  }

  let pmGroupName: string | null = null

  if (profile.pm_group_id) {
    const { data: pmGroup } = await supabase
      .from('pm_groups')
      .select('name')
      .eq('id', profile.pm_group_id)
      .single()

    pmGroupName = pmGroup?.name ?? null
  }

  const status = calculateServiceStatus(
    profile.enlist_date,
    profile.discharge_date
  )

  const displayRole =
    profile.role === 'admin'
      ? '관리자'
      : profile.role === 'pm_leader'
      ? 'PM지기'
      : '일반 사용자'

  const displayMemberType =
    profile.member_type === 'soldier'
      ? '군지음이'
      : profile.member_type === 'youth'
      ? '지음이'
      : '-'

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-2xl font-bold text-white shadow-sm">
              {profile.name?.slice(0, 1) || 'U'}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900">{profile.name}</h2>
              <p className="mt-1 text-sm text-slate-500">
                {displayRole} · {displayMemberType}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                  {displayRole}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                  {displayMemberType}
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                  PM: {pmGroupName ?? '미배정'}
                </span>
              </div>
            </div>
          </div>

          {profile.member_type === 'soldier' && status && (
            <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
              <TopStat label="진행률" value={`${status.progress}%`} />
              <TopStat label="전역까지" value={`D-${status.remainingDays}`} />
            </div>
          )}
        </div>
      </section>

      <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5">
            <p className="text-sm font-medium text-slate-500">기본 정보</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">내 프로필</h3>
          </div>

          <div className="space-y-3">
            <InfoRow label="이름" value={profile.name} />
            <InfoRow label="생년월일" value={profile.birth_date ?? '-'} />
            <InfoRow label="역할" value={displayRole} />
            <InfoRow label="사용자 유형" value={displayMemberType} />
            <InfoRow label="PM 소속" value={pmGroupName ?? '미배정'} />
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5">
            <p className="text-sm font-medium text-slate-500">복무 정보</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">상세 상태</h3>
          </div>

          {profile.member_type !== 'soldier' ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center">
              <p className="text-base font-semibold text-slate-800">
                일반 청년 사용자입니다
              </p>
              <p className="mt-2 text-sm text-slate-500">
                군 복무 정보는 표시되지 않습니다.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-3xl bg-slate-900 px-5 py-5 text-white">
                <p className="text-xs uppercase tracking-wide text-slate-300">
                  전역까지
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {status ? `D-${status.remainingDays}` : '-'}
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  {status ? `전체 진행률 ${status.progress}%` : '계산 불가'}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">진행률</span>
                  <span className="font-semibold text-slate-900">
                    {status ? `${status.progress}%` : '-'}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-3 rounded-full bg-slate-900"
                    style={{ width: `${status ? status.progress : 0}%` }}
                  />
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <InfoCard label="입대일" value={profile.enlist_date ?? '-'} />
                <InfoCard label="전역일" value={profile.discharge_date ?? '-'} />
              </div>

              <InfoCard label="부대" value={profile.unit_name || '미입력'} />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function TopStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-center">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  )
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  )
}