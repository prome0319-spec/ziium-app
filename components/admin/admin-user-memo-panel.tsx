'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type ProfileRow = {
  id: string
  name: string
}

type MemoRow = {
  id: string
  target_user_id: string
  admin_user_id: string
  memo: string
  created_at: string
}

export default function AdminUserMemoPanel() {
  const supabase = createClient()

  const [profiles, setProfiles] = useState<ProfileRow[]>([])
  const [memos, setMemos] = useState<MemoRow[]>([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [memoText, setMemoText] = useState('')
  const [currentAdminId, setCurrentAdminId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [saveMessage, setSaveMessage] = useState('')

  const profileNameMap = useMemo(() => {
    return new Map(profiles.map((profile) => [profile.id, profile.name]))
  }, [profiles])

  const filteredMemos = useMemo(() => {
    if (!selectedUserId) return memos
    return memos.filter((memo) => memo.target_user_id === selectedUserId)
  }, [memos, selectedUserId])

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
        { data: memoRows, error: memoError },
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('profiles').select('id, name').order('name', { ascending: true }),
        supabase
          .from('admin_user_memos')
          .select('id, target_user_id, admin_user_id, memo, created_at')
          .order('created_at', { ascending: false }),
      ])

      if (userError || !user) {
        setErrorMessage('현재 로그인 사용자를 확인할 수 없습니다.')
        setLoading(false)
        return
      }

      if (profileError) {
        setErrorMessage(`사용자 목록을 불러오지 못했습니다: ${profileError.message}`)
        setLoading(false)
        return
      }

      if (memoError) {
        setErrorMessage(`메모 목록을 불러오지 못했습니다: ${memoError.message}`)
        setLoading(false)
        return
      }

      const nextProfiles = profileRows ?? []

      setCurrentAdminId(user.id)
      setProfiles(nextProfiles)
      setMemos(memoRows ?? [])

      if (nextProfiles.length > 0) {
        setSelectedUserId((prev) => prev || nextProfiles[0].id)
      }

      setLoading(false)
    }

    load()
  }, [supabase])

  const handleCreateMemo = async () => {
    setErrorMessage('')
    setSaveMessage('')

    if (!currentAdminId) {
      setErrorMessage('현재 관리자 정보를 확인할 수 없습니다.')
      return
    }

    if (!selectedUserId) {
      setErrorMessage('메모를 남길 사용자를 선택해주세요.')
      return
    }

    if (!memoText.trim()) {
      setErrorMessage('메모 내용을 입력해주세요.')
      return
    }

    setSaving(true)

    const payload = {
      target_user_id: selectedUserId,
      admin_user_id: currentAdminId,
      memo: memoText.trim(),
    }

    const { data, error } = await supabase
      .from('admin_user_memos')
      .insert(payload)
      .select('id, target_user_id, admin_user_id, memo, created_at')
      .single()

    if (error) {
      setErrorMessage(`메모 저장에 실패했습니다: ${error.message}`)
      setSaving(false)
      return
    }

    setMemos((prev) => [data as MemoRow, ...prev])
    setMemoText('')
    setSaveMessage('메모가 저장되었습니다.')
    setSaving(false)
  }

  const handleDeleteMemo = async (memoId: string) => {
    setErrorMessage('')
    setSaveMessage('')

    const { error } = await supabase
      .from('admin_user_memos')
      .delete()
      .eq('id', memoId)

    if (error) {
      setErrorMessage(`메모 삭제에 실패했습니다: ${error.message}`)
      return
    }

    setMemos((prev) => prev.filter((memo) => memo.id !== memoId))
    setSaveMessage('메모가 삭제되었습니다.')
  }

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">메모 기능을 불러오는 중...</p>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5">
        <p className="text-sm font-medium text-slate-500">관리자 메모</p>
        <h2 className="mt-2 text-xl font-bold text-slate-900">내부 기록</h2>
        <p className="mt-2 text-sm text-slate-500">
          사용자별 내부 메모를 남기고 관리합니다.
        </p>
      </div>

      <div className="space-y-4">
        <Field label="대상 사용자">
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
          >
            {profiles.map((profile) => (
              <option key={profile.id} value={profile.id}>
                {profile.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="메모 내용">
          <textarea
            value={memoText}
            onChange={(e) => setMemoText(e.target.value)}
            rows={5}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
            placeholder="예: 최근 휴가 일정 조율 필요, PM 배정 검토 필요"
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

        <button
          type="button"
          onClick={handleCreateMemo}
          disabled={saving}
          className="w-full rounded-2xl bg-slate-900 px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
        >
          {saving ? '저장 중...' : '메모 저장'}
        </button>
      </div>

      <div className="mt-6 border-t border-slate-200 pt-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              선택 사용자 메모
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              최근 작성 순으로 표시됩니다.
            </p>
          </div>

          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
            {filteredMemos.length}개
          </span>
        </div>

        {filteredMemos.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            등록된 메모가 없습니다.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMemos.map((memo) => (
              <article
                key={memo.id}
                className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {profileNameMap.get(memo.target_user_id) ?? '알 수 없는 사용자'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      작성자: {profileNameMap.get(memo.admin_user_id) ?? '관리자'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      작성일: {formatDateTime(memo.created_at)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteMemo(memo.id)}
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    삭제
                  </button>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {memo.memo}
                </p>
              </article>
            ))}
          </div>
        )}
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

function formatDateTime(value: string) {
  return new Date(value).toLocaleString('ko-KR')
}