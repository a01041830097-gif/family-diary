'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import type { Diary } from '@/types'
import { extractFirstImageSrc, formatDateShort, getEmotion, getWeather } from '@/lib/utils'

interface DiaryCardProps {
  diary: Diary
}

export function DiaryCard({ diary }: DiaryCardProps) {
  const thumbnail = extractFirstImageSrc(diary.content)
  const emotion = getEmotion(diary.emotion)
  const weather = getWeather(diary.weather)

  return (
    <Link href={`/diary/${diary.id}`} className="block h-full">
      <Card className="overflow-hidden hover:shadow-md transition-shadow h-full flex flex-col">
        {/* 썸네일 */}
        <div className="relative aspect-[4/3] bg-muted flex-shrink-0">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={diary.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-3xl text-muted-foreground/40">
              {emotion?.emoji ?? '📷'}
            </div>
          )}
        </div>

        <CardContent className="p-3 flex flex-col gap-1 flex-1">
          {/* 제목 */}
          <h3 className="font-semibold text-sm leading-snug line-clamp-1 text-foreground">
            {diary.title}
          </h3>

          {/* 작성자 & 날짜 */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{diary.author_name}</span>
            <span>{formatDateShort(diary.created_at)}</span>
          </div>

          {/* 감정/날씨 */}
          {(emotion || weather) && (
            <div className="flex items-center gap-1 text-sm">
              {emotion && <span title={emotion.label}>{emotion.emoji}</span>}
              {weather && <span title={weather.label}>{weather.emoji}</span>}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
