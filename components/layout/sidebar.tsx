'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/dashboard', label: '대시보드' },
  { href: '/calendar', label: '캘린더' },
  { href: '/leave', label: '휴가등록' },
  { href: '/community', label: '커뮤니티' },
  { href: '/profile', label: '프로필' },
  { href: '/admin', label: '관리자' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200/80 bg-white/80 xl:block">
      <div className="sticky top-16 p-4">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Navigation
          </p>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center rounded-2xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </aside>
  )
}