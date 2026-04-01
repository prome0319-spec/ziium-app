import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '지음',
  description: '청년부 군인 휴가 관리 + 공동체 운영',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  )
}