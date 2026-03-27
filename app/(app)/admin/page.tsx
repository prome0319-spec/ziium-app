import { requireAdminUser } from '@/lib/auth/guard'
import AdminUserManagement from '@/components/admin/admin-user-management'
import AdminUserMemoPanel from '@/components/admin/admin-user-memo-panel'
import PmGroupManager from '@/components/admin/pm-group-manager'
import PmStatsOverview from '@/components/admin/pm-stats-overview'

export default async function AdminPage() {
  const { profile } = await requireAdminUser()

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-5 py-6 text-white shadow-lg md:px-6 md:py-7">
        <p className="text-sm text-slate-300">관리자 전용</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          관리자 페이지
        </h1>
        <p className="mt-3 max-w-3xl text-sm text-slate-300 md:text-base">
          사용자, PM 그룹, 메모, 운영 통계를 한 곳에서 관리합니다.
        </p>

        <div className="mt-5 inline-flex rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
          <div>
            <p className="text-xs text-slate-300">현재 로그인</p>
            <p className="mt-1 text-sm font-semibold">{profile.name}</p>
          </div>
        </div>
      </section>

      <PmStatsOverview />
      <PmGroupManager />

      <div className="grid gap-6 2xl:grid-cols-[1.2fr_0.8fr]">
        <AdminUserManagement />
        <AdminUserMemoPanel />
      </div>
    </div>
  )
}