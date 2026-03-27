import LeaveManager from '@/components/leave/leave-manager'

export default function LeavePage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-5 py-6 text-white shadow-lg md:px-6 md:py-7">
        <p className="text-sm text-slate-300">휴가 관리</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          휴가 등록
        </h1>
        <p className="mt-3 text-sm text-slate-300 md:text-base">
          시작일, 종료일, 휴가 종류를 입력하고 등록한 휴가를 바로 수정하거나 삭제할 수 있습니다.
        </p>
      </section>

      <LeaveManager />
    </div>
  )
}