import AppCalendar from '@/components/calendar/app-calendar'

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-5 py-6 text-white shadow-lg md:px-6 md:py-7">
        <p className="text-sm text-slate-300">일정 한눈에 보기</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          캘린더
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-slate-300 md:text-base">
          휴가, 공동체 이벤트, 관리자 일정, 생일을 한 화면에서 확인할 수 있습니다.
        </p>
      </section>

      <AppCalendar />
    </div>
  )
}