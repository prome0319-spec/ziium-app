'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type LeaveType = 'regular' | 'reward' | 'overnight'

type LeaveRow = {
  id: string
  user_id: string
  start_date: string
  end_date: string
  leave_type: LeaveType
  memo: string | null
  created_at?: string
}

const leaveTypeLabelMap: Record<LeaveType, string> = {
  regular: '정기',
  reward: '포상',
  overnight: '외박',
}

const leaveTypeToneMap: Record<LeaveType, string> = {
  regular: 'bg-blue-50 text-blue-700 border-blue-200',
  reward: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  overnight: 'bg-amber-50 text-amber-700 border-amber-200',
}

export default function LeaveManager() {
  const supabase = createClient()

  const [userId, setUserId] = useState<string | null>(null)
  const [leaves, setLeaves] = useState<LeaveRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [leaveType, setLeaveType] = useState<LeaveType>('regular')
  const [memo, setMemo] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMessage('')

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setErrorMessage('로그인 정보를 확인할 수 없습니다.')
        setLoading(false)
        return
      }

      setUserId(user.id)

      const { data, error } = await supabase
        .from('leaves')
        .select('id, user_id, start_date, end_date, leave_type, memo, created_at')
        .eq('user_id', user.id)
        .order('start_date', { ascending: false })

      if (error) {
        setErrorMessage(`휴가 목록을 불러오지 못했습니다: ${error.message}`)
        setLoading(false)
        return
      }

      setLeaves((data ?? []) as LeaveRow[])
      setLoading(false)
    }

    load()
  }, [supabase])

  const summary = useMemo(() => {
    return {
      total: leaves.length,
      regular: leaves.filter((leave) => leave.leave_type === 'regular').length,
      reward: leaves.filter((leave) => leave.leave_type === 'reward').length,
      overnight: leaves.filter((leave) => leave.leave_type === 'overnight').length,
    }
  }, [leaves])

  const resetForm = () => {
    setEditingId(null)
    setStartDate('')
    setEndDate('')
    setLeaveType('regular')
    setMemo('')
    setErrorMessage('')
    setSaveMessage('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    setSaveMessage('')

    if (!userId) {
      setErrorMessage('로그인 정보를 확인할 수 없습니다.')
      return
    }

    if (!startDate || !endDate) {
      setErrorMessage('시작일과 종료일을 입력해주세요.')
      return
    }

    if (endDate < startDate) {
      setErrorMessage('종료일은 시작일보다 빠를 수 없습니다.')
      return
    }

    setSaving(true)

    const payload = {
      user_id: userId,
      start_date: startDate,
      end_date: endDate,
      leave_type: leaveType,
      memo: memo.trim() || null,
    }

    if (editingId) {
      const { data, error } = await supabase
        .from('leaves')
        .update(payload)
        .eq('id', editingId)
        .eq('user_id', userId)
        .select('id, user_id, start_date, end_date, leave_type, memo, created_at')
        .single()

      if (error) {
        setErrorMessage(`휴가 수정에 실패했습니다: ${error.message}`)
        setSaving(false)
        return
      }

      setLeaves((prev) =>
        prev.map((leave) => (leave.id === editingId ? (data as LeaveRow) : leave))
      )
      setSaveMessage('휴가가 수정되었습니다.')
    } else {
      const { data, error } = await supabase
        .from('leaves')
        .insert(payload)
        .select('id, user_id, start_date, end_date, leave_type, memo, created_at')
        .single()

      if (error) {
        setErrorMessage(`휴가 등록에 실패했습니다: ${error.message}`)
        setSaving(false)
        return
      }

      setLeaves((prev) =>
        [data as LeaveRow, ...prev].sort((a, b) => (a.start_date < b.start_date ? 1 : -1))
      )
      setSaveMessage('휴가가 등록되었습니다.')
    }

    setSaving(false)
    resetForm()
  }

  const handleEdit = (leave: LeaveRow) => {
    setEditingId(leave.id)
    setStartDate(leave.start_date)
    setEndDate(leave.end_date)
    setLeaveType(leave.leave_type)
    setMemo(leave.memo ?? '')
    setErrorMessage('')
    setSaveMessage('')
  }

  const handleDelete = async (leaveId: string) => {
    if (!userId) return

    const ok = window.confirm('이 휴가를 삭제하시겠습니까?')
    if (!ok) return

    setErrorMessage('')
    setSaveMessage('')

    const { error } = await supabase
      .from('leaves')
      .delete()
      .eq('id', leaveId)
      .eq('user_id', userId)

    if (error) {
      setErrorMessage(`휴가 삭제에 실패했습니다: ${error.message}`)
      return
    }

    setLeaves((prev) => prev.filter((leave) => leave.id !== leaveId))

    if (editingId === leaveId) {
      resetForm()
    }

    setSaveMessage('휴가가 삭제되었습니다.')
  }

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">휴가 정보를 불러오는 중...</p>
      </section>
    )
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="등록 휴가" value={`${summary.total}건`} />
        <StatCard label="정기" value={`${summary.regular}건`} />
        <StatCard label="포상" value={`${summary.reward}건`} />
        <StatCard label="외박" value={`${summary.overnight}건`} />
      </section>

      <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5">
            <p className="text-sm font-medium text-slate-500">입력 폼</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {editingId ? '휴가 수정' : '휴가 등록'}
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              휴가 일정을 입력하고 저장하세요.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="시작일">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
                />
              </Field>

              <Field label="종료일">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
                />
              </Field>
            </div>

            <Field label="휴가 종류">
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
              >
                <option value="regular">정기</option>
                <option value="reward">포상</option>
                <option value="overnight">외박</option>
              </select>
            </Field>

            <Field label="메모">
              <textarea
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                rows={5}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
                placeholder="예: 외박, 면회, 개인 일정 등"
              />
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
                {saving ? '저장 중...' : editingId ? '휴가 수정 저장' : '휴가 등록'}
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
              <p className="text-sm font-medium text-slate-500">내 휴가 목록</p>
              <h2 className="mt-2 text-xl font-bold text-slate-900">등록 내역</h2>
              <p className="mt-2 text-sm text-slate-500">
                등록한 휴가를 수정하거나 삭제할 수 있습니다.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center">
              <p className="text-xs text-slate-500">총 휴가</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {leaves.length}건
              </p>
            </div>
          </div>

          {leaves.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
              아직 등록된 휴가가 없습니다.
            </div>
          ) : (
            <div className="space-y-4">
              {leaves.map((leave) => (
                <article
                  key={leave.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4 md:p-5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${leaveTypeToneMap[leave.leave_type]}`}
                        >
                          {leaveTypeLabelMap[leave.leave_type]}
                        </span>

                        <span className="text-sm font-semibold text-slate-900">
                          {leave.start_date} ~ {leave.end_date}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {leave.memo || '메모 없음'}
                      </p>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(leave)}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        수정
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(leave.id)}
                        className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </section>
  )
}