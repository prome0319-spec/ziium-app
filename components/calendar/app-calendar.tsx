'use client'

import { useEffect, useMemo, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { createClient } from '@/lib/supabase/client'
import {
  buildBirthdayEvents,
  buildLeaveEvents,
  buildScheduleEvents,
  type CalendarEventItem,
} from '@/lib/calendar/events'

type LeaveRow = {
  id: string
  user_id: string
  start_date: string
  end_date: string
  leave_type: 'regular' | 'reward' | 'overnight'
  memo: string | null
  profiles?: {
    name: string
  } | null
}

type ProfileNameRow = {
  id: string
  name: string
}

type EventRow = {
  id: string
  title: string
  start_at: string
  end_at: string
  event_type: 'church' | 'admin'
  content: string | null
}

type BirthdayRow = {
  id: string
  name: string
  birth_date: string | null
}

type SelectedEvent = {
  title: string
  start: string
  end: string
  details: string[]
  typeLabel: string
} | null

export default function AppCalendar() {
  const supabase = createClient()

  const [leaveRows, setLeaveRows] = useState<LeaveRow[]>([])
  const [eventRows, setEventRows] = useState<EventRow[]>([])
  const [birthdayRows, setBirthdayRows] = useState<BirthdayRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedEvent, setSelectedEvent] = useState<SelectedEvent>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setErrorMessage('')

      const [
        { data: leaves, error: leavesError },
        { data: schedules, error: schedulesError },
        { data: birthdays, error: birthdaysError },
        { data: profileNames, error: profileNamesError },
      ] = await Promise.all([
        supabase
          .from('leaves')
          .select('id, user_id, start_date, end_date, leave_type, memo')
          .order('start_date', { ascending: true }),

        supabase
          .from('events')
          .select('id, title, start_at, end_at, event_type, content')
          .order('start_at', { ascending: true }),

        supabase
          .from('profiles')
          .select('id, name, birth_date')
          .not('birth_date', 'is', null)
          .order('birth_date', { ascending: true }),

        supabase
          .from('profiles')
          .select('id, name')
          .order('name', { ascending: true }),
      ])

      if (leavesError) {
        setErrorMessage(`휴가 데이터를 불러오지 못했습니다: ${leavesError.message}`)
        setLoading(false)
        return
      }

      if (schedulesError) {
        setErrorMessage(`이벤트 데이터를 불러오지 못했습니다: ${schedulesError.message}`)
        setLoading(false)
        return
      }

      if (birthdaysError) {
        setErrorMessage(`생일 데이터를 불러오지 못했습니다: ${birthdaysError.message}`)
        setLoading(false)
        return
      }

      if (profileNamesError) {
        setErrorMessage(
          `사용자 이름 데이터를 불러오지 못했습니다: ${profileNamesError.message}`
        )
        setLoading(false)
        return
      }

      const profileNameMap = new Map(
        ((profileNames ?? []) as ProfileNameRow[]).map((profile) => [
          profile.id,
          profile.name,
        ])
      )

      const mergedLeaves: LeaveRow[] = (
        (leaves ?? []) as Omit<LeaveRow, 'profiles'>[]
      ).map((leave) => ({
        ...leave,
        profiles: {
          name: profileNameMap.get(leave.user_id) ?? '사용자',
        },
      }))

      setLeaveRows(mergedLeaves)
      setEventRows((schedules ?? []) as EventRow[])
      setBirthdayRows((birthdays ?? []) as BirthdayRow[])
      setLoading(false)
    }

    load()
  }, [supabase])

  const calendarEvents = useMemo<CalendarEventItem[]>(() => {
    const currentYear = new Date().getFullYear()

    return [
      ...buildLeaveEvents(leaveRows),
      ...buildScheduleEvents(eventRows),
      ...buildBirthdayEvents(birthdayRows, currentYear - 1, currentYear + 1),
    ]
  }, [leaveRows, eventRows, birthdayRows])

  const summary = useMemo(() => {
    return {
      leaves: leaveRows.length,
      schedules: eventRows.length,
      birthdays: birthdayRows.length,
      total: leaveRows.length + eventRows.length + birthdayRows.length,
    }
  }, [leaveRows, eventRows, birthdayRows])

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm text-slate-500">캘린더를 불러오는 중...</p>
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
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="전체 일정" value={`${summary.total}개`} />
        <StatCard label="휴가" value={`${summary.leaves}개`} />
        <StatCard label="이벤트" value={`${summary.schedules}개`} />
        <StatCard label="생일" value={`${summary.birthdays}명`} />
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">일정 범례</p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">통합 캘린더</h2>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <LegendChip label="휴가" className="bg-blue-50 text-blue-700 border-blue-200" />
            <LegendChip label="이벤트" className="bg-green-50 text-green-700 border-green-200" />
            <LegendChip label="관리자 일정" className="bg-red-50 text-red-700 border-red-200" />
            <LegendChip label="생일" className="bg-violet-50 text-violet-700 border-violet-200" />
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 md:p-4">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek',
            }}
            locale="ko"
            height="auto"
            events={calendarEvents}
            eventClick={(info) => {
              const ext = info.event.extendedProps as Record<string, unknown>
              const details: string[] = []
              let typeLabel = ''

              if (ext.type === 'leave') {
                typeLabel = '휴가'
                details.push(`종류: ${formatLeaveType(String(ext.leaveType ?? '-'))}`)
                details.push(`사용자: ${String(ext.userName ?? '-')}`)
                if (ext.memo) details.push(`메모: ${String(ext.memo)}`)
              }

              if (ext.type === 'schedule') {
                typeLabel = '이벤트'
                details.push(
                  `구분: ${String(ext.eventType ?? '-') === 'admin' ? '관리자 일정' : '공동체 이벤트'}`
                )
                if (ext.content) details.push(`내용: ${String(ext.content)}`)
              }

              if (ext.type === 'birthday') {
                typeLabel = '생일'
                details.push(`사용자: ${String(ext.userName ?? '-')}`)
              }

              setSelectedEvent({
                title: info.event.title,
                start: formatDateOrDateTime(info.event.start, Boolean(info.event.allDay)),
                end:
                  info.event.end
                    ? formatDateOrDateTime(info.event.end, Boolean(info.event.allDay))
                    : '종일 일정',
                details,
                typeLabel,
              })
            }}
          />
        </div>
      </section>

      {selectedEvent && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                  {selectedEvent.typeLabel}
                </span>
              </div>

              <h2 className="mt-3 text-xl font-bold text-slate-900">
                {selectedEvent.title}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                시작: {selectedEvent.start}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                종료: {selectedEvent.end}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              닫기
            </button>
          </div>

          {selectedEvent.details.length > 0 && (
            <ul className="mt-5 space-y-3">
              {selectedEvent.details.map((detail, index) => (
                <li
                  key={`${detail}-${index}`}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-700"
                >
                  {detail}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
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

function LegendChip({
  label,
  className,
}: {
  label: string
  className: string
}) {
  return (
    <span className={`rounded-full border px-3 py-1 font-semibold ${className}`}>
      {label}
    </span>
  )
}

function formatDateOrDateTime(date: Date | null, allDay: boolean) {
  if (!date) return '-'

  if (allDay) {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date)
  }

  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function formatLeaveType(value: string) {
  if (value === 'regular') return '정기'
  if (value === 'reward') return '포상'
  if (value === 'overnight') return '외박'
  return value
}