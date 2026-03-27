'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type RoleType = 'user' | 'pm_leader' | 'admin'
type MemberType = 'soldier' | 'youth' | null

type ProfileRow = {
  id: string
  name: string
  role: RoleType
  member_type: MemberType
  birth_date: string | null
  enlist_date: string | null
  discharge_date: string | null
  unit_name: string | null
  onboarding_completed: boolean
  pm_group_id: string | null
}

type PmGroupRow = {
  id: string
  name: string
}

type EditableRow = ProfileRow & {
  nextRole: RoleType
  nextPmGroupId: string
  nextMemberType: Exclude<MemberType, null>
  nextEnlistDate: string
  nextDischargeDate: string
  nextUnitName: string
  saving: boolean
  saveMessage: string
}

export default function AdminUserManagement() {
  const supabase = createClient()

  const [rows, setRows] = useState<EditableRow[]>([])
  const [pmGroups, setPmGroups] = useState<PmGroupRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const groupNameMap = useMemo(() => {
    return new Map(pmGroups.map((group) => [group.id, group.name]))
  }, [pmGroups])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMessage('')

      const [{ data: profiles, error: profilesError }, { data: groups, error: groupsError }] =
        await Promise.all([
          supabase
            .from('profiles')
            .select(`
              id,
              name,
              role,
              member_type,
              birth_date,
              enlist_date,
              discharge_date,
              unit_name,
              onboarding_completed,
              pm_group_id
            `)
            .order('created_at', { ascending: false }),
          supabase.from('pm_groups').select('id, name').order('name', { ascending: true }),
        ])

      if (profilesError) {
        setErrorMessage(`사용자 목록을 불러오지 못했습니다: ${profilesError.message}`)
        setLoading(false)
        return
      }

      if (groupsError) {
        setErrorMessage(`PM 목록을 불러오지 못했습니다: ${groupsError.message}`)
        setLoading(false)
        return
      }

      const nextRows: EditableRow[] = (profiles ?? []).map((profile) => ({
        ...profile,
        nextRole: profile.role,
        nextPmGroupId: profile.pm_group_id ?? '',
        nextMemberType: profile.member_type ?? 'youth',
        nextEnlistDate: profile.enlist_date ?? '',
        nextDischargeDate: profile.discharge_date ?? '',
        nextUnitName: profile.unit_name ?? '',
        saving: false,
        saveMessage: '',
      }))

      setRows(nextRows)
      setPmGroups(groups ?? [])
      setLoading(false)
    }

    load()
  }, [supabase])

  const updateRow = (id: string, patch: Partial<EditableRow>) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    )
  }

  const handleMemberTypeChange = (
    row: EditableRow,
    nextMemberType: Exclude<MemberType, null>
  ) => {
    if (nextMemberType === 'youth') {
      updateRow(row.id, {
        nextMemberType,
        nextEnlistDate: '',
        nextDischargeDate: '',
        nextUnitName: '',
        saveMessage: '',
      })
      return
    }

    updateRow(row.id, {
      nextMemberType,
      saveMessage: '',
    })
  }

  const handleSave = async (row: EditableRow) => {
    updateRow(row.id, { saving: true, saveMessage: '' })

    if (row.nextMemberType === 'soldier') {
      if (!row.nextEnlistDate || !row.nextDischargeDate) {
        updateRow(row.id, {
          saving: false,
          saveMessage: '군지음이는 입대일과 전역일이 필요합니다.',
        })
        return
      }

      if (row.nextDischargeDate < row.nextEnlistDate) {
        updateRow(row.id, {
          saving: false,
          saveMessage: '전역일은 입대일보다 빠를 수 없습니다.',
        })
        return
      }
    }

    const payload = {
      role: row.nextRole,
      pm_group_id: row.nextPmGroupId || null,
      member_type: row.nextMemberType,
      enlist_date: row.nextMemberType === 'soldier' ? row.nextEnlistDate || null : null,
      discharge_date:
        row.nextMemberType === 'soldier' ? row.nextDischargeDate || null : null,
      unit_name:
        row.nextMemberType === 'soldier' ? row.nextUnitName.trim() || null : null,
    }

    const { error } = await supabase.from('profiles').update(payload).eq('id', row.id)

    if (error) {
      updateRow(row.id, {
        saving: false,
        saveMessage: `저장 실패: ${error.message}`,
      })
      return
    }

    updateRow(row.id, {
      role: row.nextRole,
      pm_group_id: row.nextPmGroupId || null,
      member_type: row.nextMemberType,
      enlist_date: row.nextMemberType === 'soldier' ? row.nextEnlistDate || null : null,
      discharge_date:
        row.nextMemberType === 'soldier' ? row.nextDischargeDate || null : null,
      unit_name:
        row.nextMemberType === 'soldier' ? row.nextUnitName.trim() || null : null,
      saving: false,
      saveMessage: '저장 완료',
    })
  }

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">사용자 목록을 불러오는 중...</p>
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

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">사용자 관리</p>
          <h2 className="mt-2 text-xl font-bold text-slate-900">권한 / 소속 / 유형</h2>
          <p className="mt-2 text-sm text-slate-500">
            사용자 역할, PM, 유형, 군 복무 정보를 수정합니다.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
          <p className="text-xs text-slate-500">전체 사용자</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {rows.length}명
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {rows.map((row) => {
          const isSoldier = row.nextMemberType === 'soldier'

          return (
            <article
              key={row.id}
              className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4 md:p-5"
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      {row.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      생년월일: {row.birth_date ?? '-'}
                    </p>
                  </div>

                  <span className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                    {row.onboarding_completed ? '온보딩 완료' : '온보딩 미완료'}
                  </span>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <Field label="역할">
                    <select
                      value={row.nextRole}
                      onChange={(e) =>
                        updateRow(row.id, {
                          nextRole: e.target.value as RoleType,
                          saveMessage: '',
                        })
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                    >
                      <option value="user">일반 사용자</option>
                      <option value="pm_leader">PM지기</option>
                      <option value="admin">관리자</option>
                    </select>
                  </Field>

                  <Field label="PM">
                    <select
                      value={row.nextPmGroupId}
                      onChange={(e) =>
                        updateRow(row.id, {
                          nextPmGroupId: e.target.value,
                          saveMessage: '',
                        })
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                    >
                      <option value="">미배정</option>
                      {pmGroups.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.name}
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-xs text-slate-500">
                      현재 PM:{' '}
                      {row.pm_group_id ? groupNameMap.get(row.pm_group_id) ?? '미배정' : '미배정'}
                    </p>
                  </Field>

                  <Field label="사용자 유형">
                    <select
                      value={row.nextMemberType}
                      onChange={(e) =>
                        handleMemberTypeChange(
                          row,
                          e.target.value as Exclude<MemberType, null>
                        )
                      }
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                    >
                      <option value="youth">지음이</option>
                      <option value="soldier">군지음이</option>
                    </select>
                  </Field>
                </div>

                {isSoldier && (
                  <div className="grid gap-4 lg:grid-cols-3">
                    <Field label="입대일">
                      <input
                        type="date"
                        value={row.nextEnlistDate}
                        onChange={(e) =>
                          updateRow(row.id, {
                            nextEnlistDate: e.target.value,
                            saveMessage: '',
                          })
                        }
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                      />
                    </Field>

                    <Field label="전역일">
                      <input
                        type="date"
                        value={row.nextDischargeDate}
                        onChange={(e) =>
                          updateRow(row.id, {
                            nextDischargeDate: e.target.value,
                            saveMessage: '',
                          })
                        }
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                      />
                    </Field>

                    <Field label="부대">
                      <input
                        value={row.nextUnitName}
                        onChange={(e) =>
                          updateRow(row.id, {
                            nextUnitName: e.target.value,
                            saveMessage: '',
                          })
                        }
                        placeholder="부대 입력"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                      />
                    </Field>
                  </div>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {row.saveMessage ? (
                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                      {row.saveMessage}
                    </div>
                  ) : (
                    <div className="text-sm text-slate-400">
                      변경 후 저장 버튼을 눌러 반영합니다.
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSave(row)}
                    disabled={row.saving}
                    className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
                  >
                    {row.saving ? '저장 중...' : '변경 저장'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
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