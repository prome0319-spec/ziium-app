import CommunityBoard from '@/components/community/community-board'

export default function CommunityPage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-5 py-6 text-white shadow-lg md:px-6 md:py-7">
        <p className="text-sm text-slate-300">공지 + 간단 소통</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
          커뮤니티
        </h1>
        <p className="mt-3 text-sm text-slate-300 md:text-base">
          공지, 안부, 간단한 공유 내용을 게시글과 댓글로 남길 수 있습니다.
        </p>
      </section>

      <CommunityBoard />
    </div>
  )
}