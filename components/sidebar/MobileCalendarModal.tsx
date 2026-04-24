'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Calendar } from '@/components/ui/calendar'
import { getCalendarDots } from '@/lib/actions/diary'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

interface MobileCalendarModalProps {
  open: boolean
  onClose: () => void
}

export function MobileCalendarModal({ open, onClose }: MobileCalendarModalProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentDate = searchParams.get('date') ?? undefined

  const [month, setMonth] = useState<Date>(new Date())
  const [dotDates, setDotDates] = useState<number[]>([])

  const selected = currentDate ? new Date(currentDate + 'T00:00:00+09:00') : undefined

  // 모달이 열릴 때 / 월이 바뀔 때 도트 조회 (일기 + 사진 통합)
  useEffect(() => {
    if (!open) return
    getCalendarDots(month.getFullYear(), month.getMonth() + 1)
      .then(setDotDates)
      .catch(() => setDotDates([]))
  }, [month, open])

  // 일기 또는 사진이 있는 날짜 목록 (Date 객체)
  const activeDates = dotDates.map((day) => new Date(month.getFullYear(), month.getMonth(), day))

  function handleSelect(date: Date | undefined) {
    if (!date) return

    const dateStr = format(date, 'yyyy-MM-dd')

    // 도트가 없는 날짜는 무시
    const hasContent = activeDates.some((d) => format(d, 'yyyy-MM-dd') === dateStr)
    if (!hasContent) return

    onClose()
    // 항상 메인 페이지 날짜 필터로 이동 — 일기 목록 + 이 날의 앨범을 함께 표시
    router.push(`/?date=${dateStr}`)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>날짜로 찾기</DialogTitle>
        </DialogHeader>
        <div className="flex justify-center pt-2">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            month={month}
            onMonthChange={setMonth}
            locale={ko}
            modifiers={{ hasContent: activeDates }}
            modifiersClassNames={{
              hasContent: 'relative after:absolute after:bottom-0.5 after:left-1/2 after:-translate-x-1/2 after:size-1 after:rounded-full after:bg-primary',
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
