import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from './ThemeToggle'
import { SearchBar } from '@/components/sidebar/SearchBar'
import { AuthorFilter } from '@/components/sidebar/AuthorFilter'
import { MiniCalendar } from '@/components/sidebar/MiniCalendar'
import { getAuthors } from '@/lib/actions/diary'

export async function Sidebar() {
  let authors: string[] = []
  try {
    authors = await getAuthors()
  } catch {
    // Supabase 미연결 시 빈 배열
  }

  return (
    <aside className="hidden md:flex flex-col w-[280px] shrink-0 h-screen sticky top-0 border-r border-border bg-sidebar">
      {/* 상단 스크롤 영역 — 제목/버튼/검색/필터/달력 */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* 1. 사이트 제목 */}
        <Link
          href="/"
          className="text-xl font-bold text-sidebar-foreground hover:opacity-80 transition-opacity"
        >
          꼬명이네 가족
        </Link>

        {/* 2. 새 일기 작성 버튼 */}
        <Button asChild className="w-full">
          <Link href="/new">+ 새 일기 쓰기</Link>
        </Button>

        {/* 3. 검색 */}
        <SearchBar />

        {/* 4. 작성자 필터 */}
        <AuthorFilter authors={authors} />

        {/* 5. 사진첩 링크 */}
        <Button
          asChild
          variant="ghost"
          className="w-full justify-start gap-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700"
        >
          <Link href="/photos">📷 사진첩</Link>
        </Button>

        {/* 6. 미니 달력 */}
        <MiniCalendar />
      </div>

      {/* 하단 고정 영역 — 항상 사이드바 맨 아래에 위치 */}
      <div className="shrink-0 border-t border-border p-4">
        {/* 6. 테마 전환 */}
        <ThemeToggle />
      </div>
    </aside>
  )
}
