import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'
import { EMOTIONS, WEATHERS } from './constants'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// UTC → KST 변환 후 상세 날짜 포맷 (2026년 04월 10일)
// getUTC* 메서드로 날짜 추출하여 로컬 타임존 영향 제거
export function formatDateDetail(dateStr: string): string {
  const utc = parseISO(dateStr)
  const kst = new Date(utc.getTime() + 9 * 60 * 60 * 1000)
  return format(
    new Date(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()),
    'yyyy년 MM월 dd일',
    { locale: ko },
  )
}

// UTC → KST 변환 후 목록 날짜 포맷 (2026.04.10)
export function formatDateShort(dateStr: string): string {
  const utc = parseISO(dateStr)
  const kst = new Date(utc.getTime() + 9 * 60 * 60 * 1000)
  return format(
    new Date(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()),
    'yyyy.MM.dd',
  )
}

// HTML에서 첫 번째 이미지 src 추출
export function extractFirstImageSrc(html: string): string | null {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return match ? match[1] : null
}

// HTML에서 텍스트만 추출 (미리보기용)
export function extractTextFromHtml(html: string): string {
  return html.replace(/<[^>]+>/g, '').trim()
}

// 감정 키로 이모티콘/라벨 조회
export function getEmotion(key: string | null) {
  if (!key) return null
  return EMOTIONS.find((e) => e.key === key) ?? null
}

// 날씨 키로 이모티콘/라벨 조회
export function getWeather(key: string | null) {
  if (!key) return null
  return WEATHERS.find((w) => w.key === key) ?? null
}
