type DashboardListItem = {
  primary: string
  secondary?: string
  badge?: string
}

export default function DashboardList({
  items,
  emptyMessage = '표시할 내용이 없습니다.',
}: {
  items: DashboardListItem[]
  emptyMessage?: string
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
        {emptyMessage}
      </div>
    )
  }

  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={`${item.primary}-${index}`}
          className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-4 transition hover:bg-slate-50"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 md:text-[15px]">
              {item.primary}
            </p>
            {item.secondary && (
              <p className="mt-1 text-xs text-slate-500 md:text-sm">
                {item.secondary}
              </p>
            )}
          </div>

          {item.badge && (
            <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-sm">
              {item.badge}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}