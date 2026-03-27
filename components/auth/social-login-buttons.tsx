'use client'

import { createClient } from '@/lib/supabase/client'

export default function SocialLoginButtons() {
  const handleKakaoLogin = async () => {
    const supabase = createClient()

    await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="space-y-3">
      <button
        onClick={handleKakaoLogin}
        className="flex w-full items-center justify-between rounded-2xl border border-yellow-300 bg-yellow-300 px-4 py-4 text-left text-sm font-semibold text-slate-900 shadow-sm transition hover:brightness-95"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/10 text-base font-bold">
            K
          </div>
          <div>
            <p className="text-sm font-semibold">Kakao로 시작하기</p>
            <p className="mt-0.5 text-xs font-medium text-slate-700">
              카카오 계정으로 간편 로그인
            </p>
          </div>
        </div>

        <span className="text-xs font-bold text-slate-700">→</span>
      </button>
    </div>
  )
}