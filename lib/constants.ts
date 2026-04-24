import type { EmojiItem } from '@/types'

// 감정 이모티콘 12종
export const EMOTIONS: EmojiItem[] = [
  { key: 'happy', emoji: '😊', label: '행복' },
  { key: 'joy', emoji: '😆', label: '기쁨' },
  { key: 'love', emoji: '😍', label: '사랑' },
  { key: 'calm', emoji: '😌', label: '평온' },
  { key: 'thinking', emoji: '🤔', label: '생각' },
  { key: 'surprised', emoji: '😲', label: '놀람' },
  { key: 'sad', emoji: '😢', label: '슬픔' },
  { key: 'angry', emoji: '😡', label: '화남' },
  { key: 'tired', emoji: '😴', label: '피곤' },
  { key: 'anxious', emoji: '😰', label: '불안' },
  { key: 'excited', emoji: '🤩', label: '신남' },
  { key: 'grateful', emoji: '🥰', label: '감사' },
]

// 날씨 이모티콘 8종
export const WEATHERS: EmojiItem[] = [
  { key: 'sunny', emoji: '☀️', label: '맑음' },
  { key: 'partly_cloudy', emoji: '🌤️', label: '약간 흐림' },
  { key: 'mostly_cloudy', emoji: '⛅', label: '대체로 흐림' },
  { key: 'cloudy', emoji: '☁️', label: '흐림' },
  { key: 'rainy', emoji: '🌧️', label: '비' },
  { key: 'stormy', emoji: '⛈️', label: '뇌우' },
  { key: 'snowy', emoji: '🌨️', label: '눈' },
  { key: 'windy', emoji: '🌬️', label: '바람' },
]

// 페이지당 일기 수
export const PAGE_SIZE = 10

// 허용 이미지 타입
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

// 최대 이미지 크기 (20MB)
export const MAX_IMAGE_SIZE = 20 * 1024 * 1024
