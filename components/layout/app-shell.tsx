import Navbar from '@/components/layout/navbar'
import Sidebar from '@/components/layout/sidebar'
import MobileBottomNav from '@/components/layout/mobile-bottom-nav'

export default function AppShell({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="mx-auto flex max-w-7xl">
        <Sidebar />

        <main className="min-h-[calc(100vh-64px)] flex-1 px-4 py-5 pb-24 md:px-6 md:py-6 xl:pb-6">
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  )
}