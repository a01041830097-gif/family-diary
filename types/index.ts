// 일기 기본 타입
export interface Diary {
  id: string
  title: string
  content: string
  author_name: string
  emotion: string | null
  weather: string | null
  created_at: string
  updated_at: string
}

// 이미지 포함 일기 타입
export interface DiaryWithImages extends Diary {
  diary_images: DiaryImage[]
}

// 일기 이미지 타입
export interface DiaryImage {
  id: string
  diary_id: string
  storage_path: string
  public_url: string
  file_name: string
  file_size: number
  mime_type: string
  created_at: string
}

// 목록 조회 파라미터
export interface GetDiariesParams {
  page?: number
  limit?: number
  sort?: 'latest' | 'oldest'
  search?: string
  author?: string
  date?: string
}

// 목록 조회 결과
export interface GetDiariesResult {
  diaries: Diary[]
  totalCount: number
  totalPages: number
  currentPage: number
}

// 일기 생성/수정 입력
export interface DiaryFormInput {
  title: string
  content: string
  author_name: string
  emotion?: string
  weather?: string
  images?: UploadedImage[]
  created_at?: string  // ISO 문자열 (날짜 직접 선택 시)
}

// 업로드된 이미지 정보
export interface UploadedImage {
  public_url: string
  storage_path: string
  file_name: string
  file_size: number
  mime_type: string
}

// 인접 일기 (이전/다음)
export interface AdjacentDiaries {
  prev: { id: string; title: string } | null
  next: { id: string; title: string } | null
}

// 이모티콘 항목
export interface EmojiItem {
  key: string
  emoji: string
  label: string
}

// 댓글 타입
export interface Comment {
  id: string
  diary_id: string
  author_name: string
  content: string
  created_at: string
}

// ── 사진첩 타입 ───────────────────────────────────────────

// 앨범
export interface Album {
  id: string
  title: string
  cover_image_url: string | null
  author_name: string
  created_at: string
  photo_count?: number
}

// 사진
export interface Photo {
  id: string
  album_id: string | null
  caption: string | null
  storage_path: string
  public_url: string
  file_name: string
  file_size: number
  mime_type: string
  author_name: string
  created_at: string
}

// 날짜별 사진 뷰에서 사용하는 통합 타입 (photos + diary_images)
export interface CombinedPhoto {
  id: string
  public_url: string
  storage_path: string
  caption: string | null
  author_name: string
  created_at: string
  source: 'album' | 'diary'   // 출처
  album_id?: string
  diary_id?: string
  diary_title?: string
}

// 날짜별 그룹
export interface PhotoDateGroup {
  date: string          // 'YYYY-MM-DD'
  dateLabel: string     // '2026년 4월 19일'
  photos: CombinedPhoto[]
}
