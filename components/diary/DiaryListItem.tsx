'use client'

import Link from 'next/link'
import type { Diary } from '@/types'
import { formatDateShort, getEmotion, getWeather } from '@/lib/utils'

interface DiaryListItemProps {
  diary: Diary
}

export function DiaryListItem({ diary }: DiaryListItemProps) {
  const emotion = getEmotion(diary.emotion)
  const weather = getWeather(diary.weather)

  return (
    <Link
      href={`/diary/${diary.id}`}
      className="flex items-center gap-3 py-3 px-2 border-b border-border hover:bg-muted/50 transition-colors text-sm"
    >
      {/* 날짜 */}
      <span className="w-24 shrink-0 text-muted-foreground text-xs">
        {formatDateShort(diary.created_at)}
      </span>

      {/* 감정/날씨 */}
      <span className="w-8 shrink-0 text-base">
        {emotion?.emoji ?? ''}
      </span>
      <span className="w-8 shrink-0 text-base">
        {weather?.emoji ?? ''}
      </span>

      {/* 제목 */}
      <span className="flex-1 font-medium truncate text-foreground">
        {diary.title}
      </span>

      {/* 작성자 */}
      <span className="w-16 shrink-0 text-right text-muted-foreground text-xs">
        {diary.author_name}
      </span>
    </Link>
  )
}
