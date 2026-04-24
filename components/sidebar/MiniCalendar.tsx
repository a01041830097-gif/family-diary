'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Calendar } from '@/components/ui/calendar'
import { getCalendarDots } from '@/lib/actions/diary'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

export function MiniCalendar() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentDate = searchParams.get('date') ?? undefined

  const [month, setMonth] = useState<Date>(new Date())
  const [dotDates, setDotDates] = useState<number[]>([])

  // /?date= 파라미터로 선택 상태 표시
  const selected = currentDate ? new Date(currentDate + 'T00:00:00+09:00') : undefined

  // 월이 바뀔 때 도트 데이터 조회 (일기 + 사진 통합)
  useEffect(() => {
    getCalendarDots(month.getFullYear(), month.getMonth() + 1)
      .then(setDotDates)
      .catch(() => setDotDates([]))
  }, [month])

  // 일기 또는 사진이 있는 날짜 목록 (Date 객체)
  const activeDates = dotDates.map((day) => new Date(month.getFullYear(), month.getMonth(), day))

  function handleSelect(date: Date | undefined) {
    if (!date) return

    const dateStr = format(date, 'yyyy-MM-dd')

    // 도트가 없는 날짜는 무시
    const hasContent = activeDates.some((d) => format(d, 'yyyy-MM-dd') === dateStr)
    if (!hasContent) return

    // 항상 메인 페이지 날짜 필터로 이동 — 일기 목록 + 이 날의 앨범을 함께 표시
    router.push(`/?date=${dateStr}`)
  }

  return (
    <div>
      <Calendar
        mode="single"
        selected={selected}
        onSelect={handleSelect}
        month={month}
        onMonthChange={setMonth}
        locale={ko}
        modifiers={{ hasContent: activeDates }}
        modifiersClassNames={{
          hasContent:
            'relative after:absolute after:bottom-0.5 after:left-1/2 after:-translate-x-1/2 after:size-1 after:rounded-full after:bg-primary',
        }}
        className="p-0 w-full"
      />
    </div>
  )
}
