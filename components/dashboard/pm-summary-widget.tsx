'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type RoleType = 'user' | 'pm_leader' | 'admin'
type MemberType = 'soldier' | 'youth' | null

type ProfileRow = {
  id: string
  name: string
  role: RoleType
  pm_group_id: string | null
  member_type: MemberType
}

type PmGroupRow = {
  id: string
  name: string
  leader_id: string | null
}

export default function PmSummaryWidget() {
  const supabase = createClient()

  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [groups, setGroups] = useState<PmGroupRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMessage('')

      const [
        {
          data: { user },
          error: userError,
        },
        { data: profileRows, error: profileError },
        { data: groupRows, error: groupError },
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase
          .from('profiles')
          .select('id, name, role, pm_group_id, member_type')
          .order('name', { ascending: true }),
        supabase
          .from('pm_groups')
          .select('id, name, leader_id')
          .order('name', { ascending: true }),
      ])

      if (userError || !user) {
        setErrorMessage('로그인 정보를 확인할 수 없습니다.')
        setLoading(false)
        return
      }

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

      setCurrentUserId(user.id)
      setProfiles((profileRows ?? []) as ProfileRow[])
      setGroups((groupRows ?? []) as PmGroupRow[])
      setLoading(false)
    }

    load()
  }, [supabase])

  const currentProfile = useMemo(() => {
    return profiles.find((profile) => profile.id === currentUserId) ?? null
  }, [profiles, currentUserId])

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
        <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
          PM 현황
        </h2>
        <p className="text-sm text-slate-500">불러오는 중...</p>
      </section>
    )
  }

  if (errorMessage) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
          PM 현황
        </h2>
        <p className="text-sm text-red-600">{errorMessage}</p>
      </section>
    )
  }

  if (!currentProfile || currentProfile.role === 'user') {
    return null
  }

  if (currentProfile.role === 'admin') {
    const totalGroups = groups.length
    const totalMembers = profiles.length
    const totalPmLeaders = profiles.filter(
      (profile) => profile.role === 'pm_leader'
    ).length
    const unassignedMembers = profiles.filter(
      (profile) => !profile.pm_group_id
    ).length

    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900 md:text-lg">
            PM 운영 현황
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            관리자 기준 전체 운영 요약입니다.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-xs text-slate-500">PM 그룹</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {totalGroups}개
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-xs text-slate-500">전체 인원</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {totalMembers}명
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-xs text-slate-500">PM지기</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {totalPmLeaders}명
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
            <p className="text-xs text-slate-500">미배정</p>
            <p className="mt-1 text-xl font-semibold text-slate-900">
              {unassignedMembers}명
            </p>
          </div>
        </div>
      </section>
    )
  }

  const ownGroup =
    groups.find((group) => group.id === currentProfile.pm_group_id) ??
    groups.find((group) => group.leader_id === currentProfile.id) ??
    null

  if (!ownGroup) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
          내 PM 현황
        </h2>
        <p className="text-sm text-slate-500">연결된 PM 그룹이 없습니다.</p>
      </section>
    )
  }

  const ownMembers = membersByGroupId.get(ownGroup.id) ?? []
  const soldierCount = ownMembers.filter(
    (member) => member.member_type === 'soldier'
  ).length
  const youthCount = ownMembers.filter(
    (member) => member.member_type === 'youth'
  ).length

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-900 md:text-lg">
          내 PM 현황
        </h2>
        <p className="mt-1 text-sm text-slate-500">{ownGroup.name}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
          <p className="text-xs text-slate-500">전체</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {ownMembers.length}명
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
          <p className="text-xs text-slate-500">군지음이</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {soldierCount}명
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
          <p className="text-xs text-slate-500">지음이</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">
            {youthCount}명
          </p>
        </div>
      </div>
    </section>
  )
}