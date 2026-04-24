import { Suspense } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { MobileTabBar } from '@/components/layout/MobileTabBar'

// 사이드바 + 탭바가 있는 인증된 페이지 레이아웃
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* PC 사이드바 */}
      <Suspense fallback={<div className="hidden md:block w-[280px] shrink-0" />}>
        <Sidebar />
      </Suspense>

      {/* 메인 콘텐츠 */}
      <main className="flex-1 min-w-0 pb-16 md:pb-0">
        {children}
      </main>

      {/* 모바일 하단 탭바 */}
      <Suspense>
        <MobileTabBar />
      </Suspense>
    </div>
  )
}
