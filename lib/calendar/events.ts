export type CalendarEventItem = {
  id: string
  title: string
  start: string
  end?: string
  allDay?: boolean
  backgroundColor?: string
  borderColor?: string
  extendedProps?: Record<string, unknown>
}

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

export function buildLeaveEvents(rows: LeaveRow[]): CalendarEventItem[] {
  return rows.map((row) => {
    const exclusiveEnd = addDaysToDateString(row.end_date, 1)

    return {
      id: `leave-${row.id}`,
      title: `${row.profiles?.name ?? '사용자'} 휴가`,
      start: row.start_date,
      end: exclusiveEnd,
      allDay: true,
      backgroundColor: '#2563eb',
      borderColor: '#2563eb',
      extendedProps: {
        type: 'leave',
        leaveType: row.leave_type,
        memo: row.memo,
        userName: row.profiles?.name ?? null,
      },
    }
  })
}

export function buildScheduleEvents(rows: EventRow[]): CalendarEventItem[] {
  return rows.map((row) => ({
    id: `event-${row.id}`,
    title: row.title,
    start: row.start_at,
    end: row.end_at,
    backgroundColor: row.event_type === 'admin' ? '#dc2626' : '#16a34a',
    borderColor: row.event_type === 'admin' ? '#dc2626' : '#16a34a',
    extendedProps: {
      type: 'schedule',
      eventType: row.event_type,
      content: row.content,
    },
  }))
}

export function buildBirthdayEvents(
  rows: BirthdayRow[],
  fromYear: number,
  toYear: number
): CalendarEventItem[] {
  const events: CalendarEventItem[] = []

  for (const row of rows) {
    if (!row.birth_date) continue

    const [, monthStr, dayStr] = row.birth_date.split('-')
    const month = Number(monthStr)
    const day = Number(dayStr)

    for (let year = fromYear; year <= toYear; year++) {
      let eventMonth = month
      let eventDay = day

      if (month === 2 && day === 29 && !isLeapYear(year)) {
        eventMonth = 2
        eventDay = 28
      }

      const start = `${year}-${pad2(eventMonth)}-${pad2(eventDay)}`

      events.push({
        id: `birthday-${row.id}-${year}`,
        title: `🎂 ${row.name} 생일`,
        start,
        allDay: true,
        backgroundColor: '#7c3aed',
        borderColor: '#7c3aed',
        extendedProps: {
          type: 'birthday',
          userId: row.id,
          userName: row.name,
        },
      })
    }
  }

  return events
}

function addDaysToDateString(dateStr: string, days: number) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCDate(date.getUTCDate() + days)

  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(
    date.getUTCDate()
  )}`
}

function pad2(value: number) {
  return String(value).padStart(2, '0')
}

function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}