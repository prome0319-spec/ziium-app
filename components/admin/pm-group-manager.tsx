'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type PmGroupRow = {
  id: string
  name: string
  description: string | null
  leader_id: string | null
}

type ProfileRow = {
  id: string
  name: string
  pm_group_id: string | null
  role: 'user' | 'pm_leader' | 'admin'
}

export default function PmGroupManager() {
  const supabase = createClient()

  const [groups, setGroups] = useState<PmGroupRow[]>([])
  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [groupName, setGroupName] = useState('')
  const [description, setDescription] = useState('')
  const [leaderId, setLeaderId] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMessage('')

      const [{ data: groupRows, error: groupError }, { data: profileRows, error: profileError }] =
        await Promise.all([
          supabase
            .from('pm_groups')
            .select('id, name, description, leader_id')
            .order('name', { ascending: true }),
          supabase
            .from('profiles')
            .select('id, name, pm_group_id, role')
            .order('name', { ascending: true }),
        ])

      if (groupError) {
        setErrorMessage(`PM 그룹을 불러오지 못했습니다: ${groupError.message}`)
        setLoading(false)
        return
      }

      if (profileError) {
        setErrorMessage(`사용자 정보를 불러오지 못했습니다: ${profileError.message}`)
        setLoading(false)
        return
      }

      setGroups((groupRows ?? []) as PmGroupRow[])
      setProfiles((profileRows ?? []) as ProfileRow[])
      setLoading(false)
    }

    load()
  }, [supabase])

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

  const profileNameMap = useMemo(() => {
    return new Map(profiles.map((profile) => [profile.id, profile.name]))
  }, [profiles])

  const leaderCandidates = useMemo(() => {
    return profiles.filter(
      (profile) => profile.role === 'pm_leader' || profile.role === 'admin'
    )
  }, [profiles])

  const resetForm = () => {
    setEditingId(null)
    setGroupName('')
    setDescription('')
    setLeaderId('')
    setErrorMessage('')
    setSaveMessage('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    setSaveMessage('')

    if (!groupName.trim()) {
      setErrorMessage('PM 그룹 이름을 입력해주세요.')
      return
    }

    setSaving(true)

    if (editingId) {
      const { data, error } = await supabase
        .from('pm_groups')
        .update({
          name: groupName.trim(),
          description: description.trim() || null,
          leader_id: leaderId || null,
        })
        .eq('id', editingId)
        .select('id, name, description, leader_id')
        .single()

      if (error) {
        setErrorMessage(`PM 그룹 수정에 실패했습니다: ${error.message}`)
        setSaving(false)
        return
      }

      if (leaderId) {
        const { error: leaderProfileError } = await supabase
          .from('profiles')
          .update({ pm_group_id: editingId })
          .eq('id', leaderId)

        if (leaderProfileError) {
          setErrorMessage(
            `PM 그룹은 수정되었지만 PM지기 소속 자동 반영에 실패했습니다: ${leaderProfileError.message}`
          )
          setSaving(false)
          return
        }

        setProfiles((prev) =>
          prev.map((profile) =>
            profile.id === leaderId
              ? { ...profile, pm_group_id: editingId }
              : profile
          )
        )
      }

      setGroups((prev) =>
        prev
          .map((group) => (group.id === editingId ? (data as PmGroupRow) : group))
          .sort((a, b) => a.name.localeCompare(b.name, 'ko'))
      )

      setSaveMessage('PM 그룹이 수정되었습니다.')
    } else {
      const { data, error } = await supabase
        .from('pm_groups')
        .insert({
          name: groupName.trim(),
          description: description.trim() || null,
          leader_id: leaderId || null,
        })
        .select('id, name, description, leader_id')
        .single()

      if (error) {
        setErrorMessage(`PM 그룹 생성에 실패했습니다: ${error.message}`)
        setSaving(false)
        return
      }

      if (leaderId) {
        const { error: leaderProfileError } = await supabase
          .from('profiles')
          .update({ pm_group_id: data.id })
          .eq('id', leaderId)

        if (leaderProfileError) {
          setErrorMessage(
            `PM 그룹은 생성되었지만 PM지기 소속 자동 반영에 실패했습니다: ${leaderProfileError.message}`
          )
          setSaving(false)
          return
        }

        setProfiles((prev) =>
          prev.map((profile) =>
            profile.id === leaderId
              ? { ...profile, pm_group_id: data.id }
              : profile
          )
        )
      }

      setGroups((prev) =>
        [...prev, data as PmGroupRow].sort((a, b) => a.name.localeCompare(b.name, 'ko'))
      )

      setSaveMessage('PM 그룹이 생성되었습니다.')
    }

    setSaving(false)
    resetForm()
  }

  const handleEdit = (group: PmGroupRow) => {
    setEditingId(group.id)
    setGroupName(group.name)
    setDescription(group.description ?? '')
    setLeaderId(group.leader_id ?? '')
    setErrorMessage('')
    setSaveMessage('')
  }

  const handleDelete = async (groupId: string) => {
    const ok = window.confirm(
      '이 PM 그룹을 삭제하시겠습니까?\n해당 그룹에 배정된 사용자는 자동으로 미배정 상태가 됩니다.'
    )
    if (!ok) return

    setErrorMessage('')
    setSaveMessage('')

    const { error } = await supabase.from('pm_groups').delete().eq('id', groupId)

    if (error) {
      setErrorMessage(`PM 그룹 삭제에 실패했습니다: ${error.message}`)
      return
    }

    setGroups((prev) => prev.filter((group) => group.id !== groupId))
    setProfiles((prev) =>
      prev.map((profile) =>
        profile.pm_group_id === groupId ? { ...profile, pm_group_id: null } : profile
      )
    )

    if (editingId === groupId) {
      resetForm()
    }

    setSaveMessage('PM 그룹이 삭제되었습니다.')
  }

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">PM 그룹을 불러오는 중...</p>
      </section>
    )
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <p className="text-sm font-medium text-slate-500">PM 그룹 관리</p>
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            {editingId ? 'PM 그룹 수정' : 'PM 그룹 생성'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            그룹 이름, 설명, PM지기를 관리할 수 있습니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="PM 그룹 이름">
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
              placeholder="예: PM 1, 사랑PM, 비전PM"
            />
          </Field>

          <Field label="설명">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
              placeholder="예: 20대 초반 중심 소그룹"
            />
          </Field>

          <Field label="PM지기">
            <select
              value={leaderId}
              onChange={(e) => setLeaderId(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
            >
              <option value="">미지정</option>
              {leaderCandidates.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.name} ({profile.role === 'admin' ? '관리자' : 'PM지기'})
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-slate-500">
              PM지기 후보는 관리자 또는 PM지기 권한 사용자만 표시됩니다.
            </p>
          </Field>

          {(errorMessage || saveMessage) && (
            <div
              className={`rounded-2xl px-4 py-3 text-sm ${
                errorMessage
                  ? 'border border-red-200 bg-red-50 text-red-600'
                  : 'border border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              {errorMessage || saveMessage}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-2xl bg-slate-900 px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
            >
              {saving
                ? '저장 중...'
                : editingId
                ? 'PM 그룹 수정 저장'
                : 'PM 그룹 생성'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                취소
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">PM 그룹 목록</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">현재 그룹</h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
            <p className="text-xs text-slate-500">총 그룹</p>
            <p className="mt-1 text-lg font-semibold text-slate-900">
              {groups.length}개
            </p>
          </div>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            생성된 PM 그룹이 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => {
              const members = membersByGroupId.get(group.id) ?? []

              return (
                <article
                  key={group.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4 md:p-5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {group.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {group.description || '설명 없음'}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(group)}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(group.id)}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        삭제
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    <InfoBox
                      label="인원 수"
                      value={`${members.length}명`}
                    />
                    <InfoBox
                      label="PM지기"
                      value={
                        group.leader_id
                          ? profileNameMap.get(group.leader_id) ?? '알 수 없음'
                          : '미지정'
                      }
                    />
                    <InfoBox
                      label="멤버"
                      value={
                        members.length > 0
                          ? members.map((member) => member.name).join(', ')
                          : '배정된 멤버 없음'
                      }
                    />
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

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
    </div>
  )
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold leading-6 text-slate-900">
        {value}
      </p>
    </div>
  )
}