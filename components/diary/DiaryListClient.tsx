'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { DiaryList } from './DiaryList'
import type { Diary } from '@/types'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination'

interface DiaryListClientProps {
  diaries: Diary[]
  totalPages: number
  currentPage: number
  sort: string
  searchParams: Record<string, string | undefined>
}

export function DiaryListClient({
  diaries,
  totalPages,
  currentPage,
  sort,
  searchParams,
}: DiaryListClientProps) {
  const router = useRouter()
  const pathname = usePathname()
  const urlSearchParams = useSearchParams()

  function buildUrl(updates: Record<string, string | undefined>) {
    const params = new URLSearchParams(urlSearchParams.toString())
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    return `${pathname}?${params.toString()}`
  }

  function handleSortChange(newSort: string) {
    router.push(buildUrl({ sort: newSort, page: '1' }))
  }

  // 페이지 번호 목록 생성
  function getPageNumbers(): (number | 'ellipsis')[] {
    const pages: (number | 'ellipsis')[] = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (currentPage > 3) pages.push('ellipsis')
      const start = Math.max(2, currentPage - 1)
      const end = Math.min(totalPages - 1, currentPage + 1)
      for (let i = start; i <= end; i++) pages.push(i)
      if (currentPage < totalPages - 2) pages.push('ellipsis')
      pages.push(totalPages)
    }
    return pages
  }

  // 빈 상태
  if (diaries.length === 0) {
    const isEmpty = !searchParams.search && !searchParams.author && !searchParams.date
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] text-muted-foreground">
        <p className="text-lg">
          {isEmpty ? '아직 작성된 일기가 없습니다.' : '검색 결과가 없습니다.'}
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <DiaryList
        diaries={diaries}
        sort={sort}
        onSortChange={handleSortChange}
      />

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            {currentPage > 1 && (
              <PaginationItem>
                <PaginationPrevious href={buildUrl({ page: String(currentPage - 1) })} />
              </PaginationItem>
            )}

            {getPageNumbers().map((page, idx) =>
              page === 'ellipsis' ? (
                <PaginationItem key={`ellipsis-${idx}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={page}>
                  <PaginationLink
                    href={buildUrl({ page: String(page) })}
                    isActive={page === currentPage}
                  >
                    {page}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            {currentPage < totalPages && (
              <PaginationItem>
                <PaginationNext href={buildUrl({ page: String(currentPage + 1) })} />
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}
