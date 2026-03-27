'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type MemberType = 'soldier' | 'youth' | null

type ProfileRow = {
  id: string
  name: string
  pm_group_id: string | null
  role: 'user' | 'pm_leader' | 'admin'
  member_type: MemberType
}

type PmGroupRow = {
  id: string
  name: string
  leader_id: string | null
}

export default function PmStatsOverview() {
  const supabase = createClient()

  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [groups, setGroups] = useState<PmGroupRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMessage('')

      const [{ data: profileRows, error: profileError }, { data: groupRows, error: groupError }] =
        await Promise.all([
          supabase
            .from('profiles')
            .select('id, name, pm_group_id, role, member_type')
            .order('name', { ascending: true }),
          supabase
            .from('pm_groups')
            .select('id, name, leader_id')
            .order('name', { ascending: true }),
        ])

      if (profileError) {
        setErrorMessage(`사용자 정보를 불러오지 못했습니다: ${profileError.message}`)
        setLoading(false)
        return
      }

      if (groupError) {
        setErrorMessage(`PM 정보를 불러오지 못했습니다: ${groupError.message}`)
        setLoading(false)
        return
      }

      setProfiles((profileRows ?? []) as ProfileRow[])
      setGroups((groupRows ?? []) as PmGroupRow[])
      setLoading(false)
    }

    load()
  }, [supabase])

  const profileNameMap = useMemo(() => {
    return new Map(profiles.map((profile) => [profile.id, profile.name]))
  }, [profiles])

  const membersByGroupId = useMemo(() => {
    const map = new Map<string, ProfileRow[]>()

    for (const profile of profiles) {
      if (!profile.pm_group_id) continue
      const prev = map.get(profile.pm_group_id) ?? []
      prev.push(profile)
      map.set(profile.pm_group_id, prev)
    }

    return map
  }, [profiles])

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">PM 통계를 불러오는 중...</p>
      </section>
    )
  }

  if (errorMessage) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-red-600">{errorMessage}</p>
      </section>
    )
  }

  const totalMembers = profiles.length
  const totalGroups = groups.length
  const totalAssigned = profiles.filter((profile) => !!profile.pm_group_id).length
  const totalUnassigned = profiles.filter((profile) => !profile.pm_group_id).length
  const totalPmLeaders = profiles.filter((profile) => profile.role === 'pm_leader').length

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <p className="text-sm font-medium text-slate-500">운영 통계</p>
          <h2 className="mt-2 text-xl font-bold text-slate-900">PM 통계 요약</h2>
          <p className="mt-2 text-sm text-slate-500">
            전체 운영 현황을 빠르게 확인할 수 있습니다.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="전체 인원" value={`${totalMembers}명`} />
          <StatCard label="PM 그룹" value={`${totalGroups}개`} />
          <StatCard label="PM 배정" value={`${totalAssigned}명`} />
          <StatCard label="미배정" value={`${totalUnassigned}명`} />
          <StatCard label="PM지기" value={`${totalPmLeaders}명`} />
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <p className="text-sm font-medium text-slate-500">그룹별 현황</p>
          <h2 className="mt-2 text-xl font-bold text-slate-900">PM 그룹별 인원</h2>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            생성된 PM 그룹이 없습니다.
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {groups.map((group) => {
              const members = membersByGroupId.get(group.id) ?? []
              const soldierCount = members.filter((member) => member.member_type === 'soldier').length
              const youthCount = members.filter((member) => member.member_type === 'youth').length

              return (
                <article
                  key={group.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4 md:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {group.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        PM지기:{' '}
                        {group.leader_id
                          ? profileNameMap.get(group.leader_id) ?? '알 수 없음'
                          : '미지정'}
                      </p>
                    </div>

                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                      {members.length}명
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <MiniStatCard label="전체" value={`${members.length}`} />
                    <MiniStatCard label="군지음이" value={`${soldierCount}`} />
                    <MiniStatCard label="지음이" value={`${youthCount}`} />
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white px-4 py-4">
                    <p className="text-xs text-slate-500">멤버</p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      {members.length > 0
                        ? members.map((member) => member.name).join(', ')
                        : '배정된 멤버 없음'}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </section>
  )
}

function MiniStatCard({ label, value }: { label: string; value: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white px-3 py-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </section>
  )
}