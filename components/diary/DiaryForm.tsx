'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'
import { CalendarIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { TiptapEditor } from '@/components/editor/TiptapEditor'
import { EmotionPicker } from '@/components/common/EmotionPicker'
import { WeatherPicker } from '@/components/common/WeatherPicker'
import { createDiary, updateDiary } from '@/lib/actions/diary'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { DiaryWithImages, UploadedImage } from '@/types'

interface DiaryFormProps {
  diary?: DiaryWithImages
  isEditMode?: boolean
  currentUser: string
}

export function DiaryForm({ diary, isEditMode = false, currentUser }: DiaryFormProps) {
  const router = useRouter()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [title, setTitle] = useState(diary?.title ?? '')
  const [authorName] = useState(diary?.author_name ?? currentUser)
  const [emotion, setEmotion] = useState<string | undefined>(diary?.emotion ?? undefined)
  const [weather, setWeather] = useState<string | undefined>(diary?.weather ?? undefined)
  const [content, setContent] = useState(diary?.content ?? '')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // 날짜 피커 — 수정 모드면 기존 날짜, 작성 모드면 오늘
  const initialDate = diary?.created_at ? new Date(diary.created_at) : new Date()
  initialDate.setHours(0, 0, 0, 0)
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate)
  const [calendarOpen, setCalendarOpen] = useState(false)

  function extractImagesFromContent(html: string): UploadedImage[] {
    const matches = [...html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)]
    return matches.map((m) => ({
      public_url: m[1],
      storage_path: new URL(m[1]).pathname.replace('/storage/v1/object/public/wediary-images/', ''),
      file_name: m[1].split('/').pop() ?? 'image',
      file_size: 0,
      mime_type: 'image/jpeg',
    }))
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {}
    if (!title.trim()) newErrors.title = '제목을 입력해 주세요.'
    if (!content || content === '<p></p>') newErrors.content = '내용을 입력해 주세요.'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // 선택한 날짜 + 현재 시각을 ISO 문자열로 조합
  function buildCreatedAt(date: Date): string {
    const now = new Date()
    const combined = new Date(date)
    combined.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds())
    return combined.toISOString()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    const images = extractImagesFromContent(content)
    const created_at = buildCreatedAt(selectedDate)

    try {
      if (isEditMode && diary) {
        await updateDiary(diary.id, {
          title: title.trim(),
          content,
          author_name: authorName,
          emotion,
          weather,
          images,
          created_at,
        })
        toast.success('일기가 수정되었습니다.')
        router.push(`/diary/${diary.id}`)
      } else {
        const result = await createDiary({
          title: title.trim(),
          content,
          author_name: authorName,
          emotion,
          weather,
          images,
          created_at,
        })
        toast.success('일기가 저장되었습니다.')
        router.push(`/diary/${result.id}`)
      }
    } catch {
      toast.error('저장에 실패했습니다. 다시 시도해 주세요.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      {/* 제목 */}
      <div>
        <Input
          placeholder="제목을 입력하세요"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          disabled={loading}
          className="text-lg font-medium"
        />
        {errors.title && <p className="mt-1 text-sm text-destructive">{errors.title}</p>}
      </div>

      {/* 작성 날짜 */}
      <div>
        <p className="text-xs text-muted-foreground mb-1.5">작성 날짜</p>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              className={cn('w-48 justify-start gap-2 font-normal')}
            >
              <CalendarIcon className="size-4 text-muted-foreground" />
              {format(selectedDate, 'yyyy년 MM월 dd일', { locale: ko })}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (date) {
                  setSelectedDate(date)
                  setCalendarOpen(false)
                }
              }}
              disabled={(date) => date > today}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* 작성자명 */}
      <div>
        <Input
          value={authorName}
          readOnly
          disabled
          className="bg-muted text-muted-foreground cursor-not-allowed"
        />
        <p className="mt-1 text-xs text-muted-foreground">로그인한 계정으로 자동 입력됩니다.</p>
      </div>

      {/* 감정/날씨 선택 */}
      <div className="flex flex-row gap-2">
        <EmotionPicker value={emotion} onChange={setEmotion} />
        <WeatherPicker value={weather} onChange={setWeather} />
      </div>

      {/* 본문 에디터 */}
      <div>
        <TiptapEditor
          content={content}
          onChange={setContent}
          placeholder="오늘의 이야기를 적어보세요..."
        />
        {errors.content && <p className="mt-1 text-sm text-destructive">{errors.content}</p>}
      </div>

      {/* 하단 버튼 */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={loading}>
          취소
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? '저장 중...' : isEditMode ? '수정 완료' : '저장'}
        </Button>
      </div>
    </form>
  )
}
