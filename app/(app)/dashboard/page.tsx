import Link from 'next/link'
import { Suspense } from 'react'
import DashboardCard from '@/components/dashboard/dashboard-card'
import DashboardList from '@/components/dashboard/dashboard-list'
import MyServiceStatusCard from '@/components/dashboard/my-service-status-card'
import PmSummaryWidget from '@/components/dashboard/pm-summary-widget'

const todayLeaves = [
  { primary: '김OO', secondary: '현재 휴가 중', badge: 'D-2' },
  { primary: '박OO', secondary: '오늘 복귀 예정', badge: '휴가 중' },
]

const upcomingLeaves = [
  { primary: '3월 30일 - 이OO', secondary: '정기 휴가', badge: '2박 3일' },
  { primary: '4월 3일 - 정OO', secondary: '포상 휴가', badge: '1박 2일' },
  { primary: '4월 8일 - 최OO', secondary: '외박', badge: '당일' },
]

const churchEvents = [
  { primary: '주일 청년부 모임', secondary: '3월 30일 오후 2:00', badge: '예배' },
  { primary: '봄 수련회 OT', secondary: '4월 5일 오후 7:00', badge: '모임' },
  { primary: '생일 축하 주간', secondary: '4월 첫째 주', badge: '공지' },
]

const birthdays = [
  { primary: '3월 28일 - 한OO', secondary: 'PM 2', badge: '🎂' },
  { primary: '4월 1일 - 윤OO', secondary: 'PM 1', badge: '🎂' },
  { primary: '4월 4일 - 송OO', secondary: '일반 청년', badge: '🎂' },
]

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-5 py-6 text-white shadow-lg md:px-6 md:py-7">
        <div className="max-w-3xl">
          <p className="text-sm text-slate-300">지금 상황 한눈에 보기</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            대시보드
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-300 md:text-base">
            휴가, 일정, 생일, 복무 상태를 한 화면에서 빠르게 확인합니다.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
            <p className="text-xs text-slate-300">오늘 휴가자</p>
            <p className="mt-2 text-2xl font-semibold">2명</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
            <p className="text-xs text-slate-300">다가오는 휴가</p>
            <p className="mt-2 text-2xl font-semibold">3건</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
            <p className="text-xs text-slate-300">이번 달 생일</p>
            <p className="mt-2 text-2xl font-semibold">3명</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
            <p className="text-xs text-slate-300">다가오는 행사</p>
            <p className="mt-2 text-2xl font-semibold">3건</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 2xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <DashboardCard
            title="오늘 휴가자"
            subtitle="현재 휴가 중이거나 오늘 복귀 예정인 인원입니다."
          >
            <DashboardList
              items={todayLeaves}
              emptyMessage="오늘 등록된 휴가자가 없습니다."
            />
          </DashboardCard>

          <DashboardCard
            title="다가오는 휴가"
            subtitle="가까운 일정부터 순서대로 확인합니다."
          >
            <DashboardList
              items={upcomingLeaves}
              emptyMessage="예정된 휴가가 없습니다."
            />
          </DashboardCard>

          <DashboardCard
            title="청년부 이벤트"
            subtitle="다가오는 예배와 공동체 일정을 모아 봅니다."
          >
            <DashboardList
              items={churchEvents}
              emptyMessage="등록된 이벤트가 없습니다."
            />
          </DashboardCard>
        </div>

        <div className="space-y-6">
          <Suspense
            fallback={
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
                <h2 className="mb-4 text-base font-semibold text-slate-900 md:text-lg">
                  내 복무 상태
                </h2>
                <p className="text-sm text-slate-500">불러오는 중...</p>
              </section>
            }
          >
            <MyServiceStatusCard />
          </Suspense>

          <PmSummaryWidget />

          <DashboardCard
            title="이번 달 생일"
            subtitle="가까운 생일자를 미리 확인할 수 있습니다."
          >
            <DashboardList
              items={birthdays}
              emptyMessage="이번 달 생일자가 없습니다."
            />
          </DashboardCard>

          <DashboardCard
            title="빠른 이동"
            subtitle="자주 쓰는 화면으로 바로 이동합니다."
          >
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/leave"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                휴가 등록
              </Link>
              <Link
                href="/calendar"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                캘린더 보기
              </Link>
              <Link
                href="/community"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                커뮤니티
              </Link>
              <Link
                href="/profile"
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
              >
                내 프로필
              </Link>
            </div>
          </DashboardCard>
        </div>
      </section>
    </div>
  )
}