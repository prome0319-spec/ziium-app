'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type MemberType = 'soldier' | 'youth'

export default function OnboardingForm() {
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [memberType, setMemberType] = useState<MemberType>('soldier')
  const [enlistDate, setEnlistDate] = useState('')
  const [dischargeDate, setDischargeDate] = useState('')
  const [unitName, setUnitName] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const isSoldier = memberType === 'soldier'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    if (!name.trim()) {
      setErrorMessage('이름을 입력해주세요.')
      return
    }

    if (!birthDate) {
      setErrorMessage('생년월일을 입력해주세요.')
      return
    }

    if (isSoldier && (!enlistDate || !dischargeDate)) {
      setErrorMessage('군지음이는 입대일과 전역일을 입력해주세요.')
      return
    }

    if (isSoldier && dischargeDate < enlistDate) {
      setErrorMessage('전역일은 입대일보다 빠를 수 없습니다.')
      return
    }

    setLoading(true)

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      setErrorMessage('로그인 정보를 확인할 수 없습니다. 다시 로그인해주세요.')
      setLoading(false)
      return
    }

    const payload = {
      name: name.trim(),
      birth_date: birthDate,
      member_type: memberType,
      enlist_date: isSoldier ? enlistDate : null,
      discharge_date: isSoldier ? dischargeDate : null,
      unit_name: isSoldier ? unitName.trim() || null : null,
      onboarding_completed: true,
    }

    const { error } = await supabase
      .from('profiles')
      .update(payload)
      .eq('id', user.id)

    if (error) {
      setErrorMessage(error.message)
      setLoading(false)
      return
    }

    router.replace('/dashboard')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">기본 정보</h2>
          <p className="mt-1 text-sm text-slate-500">
            이름과 생년월일을 먼저 입력해주세요.
          </p>
        </div>

        <div className="grid gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              이름
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
              placeholder="이름을 입력하세요"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              생년월일
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">사용자 유형</h2>
          <p className="mt-1 text-sm text-slate-500">
            군지음이인지, 일반 청년인지 선택해주세요.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMemberType('soldier')}
            className={`rounded-2xl border px-4 py-4 text-left transition ${
              isSoldier
                ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
            }`}
          >
            <p className="text-sm font-semibold">군지음이</p>
            <p
              className={`mt-1 text-xs ${
                isSoldier ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              입대일, 전역일, 부대 정보를 함께 입력합니다.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMemberType('youth')}
            className={`rounded-2xl border px-4 py-4 text-left transition ${
              !isSoldier
                ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
            }`}
          >
            <p className="text-sm font-semibold">지음이</p>
            <p
              className={`mt-1 text-xs ${
                !isSoldier ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              일반 청년으로 등록하며 군 복무 정보는 입력하지 않습니다.
            </p>
          </button>
        </div>
      </section>

      {isSoldier && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              군 복무 정보
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              군지음이 선택 시 아래 정보가 필요합니다.
            </p>
          </div>

          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  입대일
                </label>
                <input
                  type="date"
                  value={enlistDate}
                  onChange={(e) => setEnlistDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  전역일
                </label>
                <input
                  type="date"
                  value={dischargeDate}
                  onChange={(e) => setDischargeDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                부대
              </label>
              <input
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
                placeholder="예: 육군훈련소, 00사단"
              />
            </div>
          </div>
        </section>
      )}

      {errorMessage && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {errorMessage}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-2xl bg-slate-900 px-4 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? '저장 중...' : '시작하기'}
        </button>
      </div>
    </form>
  )
}