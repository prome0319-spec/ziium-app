import SocialLoginButtons from '@/components/auth/social-login-buttons'

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6 md:py-10">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-6 py-8 text-white shadow-lg md:px-8 md:py-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-xl font-bold backdrop-blur">
            지
          </div>

          <p className="mt-6 text-sm font-medium text-slate-300">
            청년부 군인 휴가 관리 서비스
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
            지음
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 md:text-base">
            휴가, 생일, 공동체 일정, 소그룹 운영까지.
            <br />
            청년부 구성원을 더 쉽게 관리할 수 있는 웹앱입니다.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
              <p className="text-xs text-slate-300">휴가 관리</p>
              <p className="mt-1 text-lg font-semibold">빠른 등록</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
              <p className="text-xs text-slate-300">캘린더</p>
              <p className="mt-1 text-lg font-semibold">통합 확인</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
              <p className="text-xs text-slate-300">공동체 운영</p>
              <p className="mt-1 text-lg font-semibold">PM 관리</p>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <div>
            <p className="text-sm font-medium text-slate-500">로그인</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
              바로 시작하세요
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              카카오 계정으로 로그인한 뒤 기본 정보를 입력하면
              대시보드와 캘린더를 바로 사용할 수 있습니다.
            </p>
          </div>

          <div className="mt-8">
            <SocialLoginButtons />
          </div>

          <div className="mt-8 rounded-2xl bg-slate-50 px-4 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              안내
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>• 최초 로그인 후 온보딩에서 기본 정보를 입력합니다.</li>
              <li>• 군지음이는 입대일 / 전역일을 함께 등록합니다.</li>
              <li>• 생일은 캘린더에 자동으로 표시됩니다.</li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  )
}