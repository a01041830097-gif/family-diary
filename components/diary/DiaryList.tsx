'use client'

import { useState, useEffect } from 'react'
import type { Diary } from '@/types'
import { DiaryCard } from './DiaryCard'
import { DiaryListItem } from './DiaryListItem'
import { ViewToggle } from '@/components/common/ViewToggle'

type ViewMode = 'card' | 'list'

interface DiaryListProps {
  diaries: Diary[]
  sort: string
  onSortChange: (sort: string) => void
}

export function DiaryList({ diaries, sort, onSortChange }: DiaryListProps) {
  const [view, setView] = useState<ViewMode>('card')

  // localStorage에서 뷰 모드 복원
  useEffect(() => {
    const saved = localStorage.getItem('diary-view-mode') as ViewMode | null
    if (saved === 'card' || saved === 'list') setView(saved)
  }, [])

  function handleViewChange(newView: ViewMode) {
    setView(newView)
    localStorage.setItem('diary-view-mode', newView)
  }

  return (
    <div>
      {/* 컨트롤 바 */}
      <div className="flex items-center justify-between mb-4">
        <button
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => onSortChange(sort === 'latest' ? 'oldest' : 'latest')}
        >
          {sort === 'latest' ? '최신순 ↓' : '오래된순 ↑'}
        </button>
        <ViewToggle view={view} onChange={handleViewChange} />
      </div>

      {/* 목록 */}
      {view === 'card' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {diaries.map((diary) => (
            <DiaryCard key={diary.id} diary={diary} />
          ))}
        </div>
      ) : (
        <div>
          {diaries.map((diary) => (
            <DiaryListItem key={diary.id} diary={diary} />
          ))}
        </div>
      )}
    </div>
  )
}
