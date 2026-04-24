'use server'

import { createClient, createServiceClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type {
  GetDiariesParams,
  GetDiariesResult,
  DiaryWithImages,
  AdjacentDiaries,
  DiaryFormInput,
  UploadedImage,
} from '@/types'
import { PAGE_SIZE } from '@/lib/constants'

// 일기 목록 조회 (페이지네이션 + 필터링)
export async function getDiaries(params: GetDiariesParams = {}): Promise<GetDiariesResult> {
  const supabase = await createClient()
  const { page = 1, limit = PAGE_SIZE, sort = 'latest', search, author, date } = params

  const offset = (page - 1) * limit

  let query = supabase
    .from('diaries')
    .select('*', { count: 'exact' })

  // 검색어 필터
  if (search) {
    query = query.ilike('title', `%${search}%`)
  }

  // 작성자 필터
  if (author) {
    query = query.eq('author_name', author)
  }

  // 날짜 필터 (KST 기준)
  if (date) {
    query = query.filter('created_at', 'gte', `${date}T00:00:00+09:00`)
    query = query.filter('created_at', 'lt', incrementDate(date) + 'T00:00:00+09:00')
  }

  // 정렬
  query = query.order('created_at', { ascending: sort === 'oldest' })

  // 페이지네이션
  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) throw new Error(error.message)

  const totalCount = count ?? 0
  const totalPages = Math.max(1, Math.ceil(totalCount / limit))

  return {
    diaries: data ?? [],
    totalCount,
    totalPages,
    currentPage: page,
  }
}

// 날짜 하루 증가 (YYYY-MM-DD)
function incrementDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + 1)
  return date.toISOString().split('T')[0]
}

// 일기 단건 조회 (이미지 포함)
export async function getDiaryById(id: string): Promise<DiaryWithImages | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('diaries')
    .select('*, diary_images(*)')
    .eq('id', id)
    .single()

  if (error) return null
  return data as DiaryWithImages
}

// 이전/다음 일기 조회
export async function getAdjacentDiaries(currentCreatedAt: string): Promise<AdjacentDiaries> {
  const supabase = await createClient()

  // 이전 글 (더 오래된 것 중 가장 최근)
  const { data: prevData } = await supabase
    .from('diaries')
    .select('id, title')
    .lt('created_at', currentCreatedAt)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  // 다음 글 (더 최신 것 중 가장 오래된)
  const { data: nextData } = await supabase
    .from('diaries')
    .select('id, title')
    .gt('created_at', currentCreatedAt)
    .order('created_at', { ascending: true })
    .limit(1)
    .single()

  return {
    prev: prevData ?? null,
    next: nextData ?? null,
  }
}

// 일기 생성
export async function createDiary(input: DiaryFormInput): Promise<{ id: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('diaries')
    .insert({
      title: input.title,
      content: input.content,
      author_name: input.author_name,
      emotion: input.emotion ?? null,
      weather: input.weather ?? null,
      ...(input.created_at ? { created_at: input.created_at } : {}),
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)

  // 이미지 레코드 저장
  if (input.images && input.images.length > 0) {
    await saveImageRecords(data.id, input.images)
  }

  revalidatePath('/')
  return { id: data.id }
}

// 일기 수정
export async function updateDiary(id: string, input: DiaryFormInput): Promise<void> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('diaries')
    .update({
      title: input.title,
      content: input.content,
      author_name: input.author_name,
      emotion: input.emotion ?? null,
      weather: input.weather ?? null,
      ...(input.created_at ? { created_at: input.created_at } : {}),
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  // 기존 이미지 레코드 삭제 후 새로 저장
  await supabase.from('diary_images').delete().eq('diary_id', id)

  if (input.images && input.images.length > 0) {
    await saveImageRecords(id, input.images)
  }

  revalidatePath('/')
  revalidatePath(`/diary/${id}`)
}

// 일기 삭제
export async function deleteDiary(id: string): Promise<void> {
  const supabase = await createClient()
  const serviceClient = await createServiceClient()

  // 이미지 레코드 조회
  const { data: images } = await supabase
    .from('diary_images')
    .select('storage_path')
    .eq('diary_id', id)

  // Storage 파일 삭제
  if (images && images.length > 0) {
    const paths = images.map((img) => img.storage_path)
    await serviceClient.storage.from('wediary-images').remove(paths)
  }

  // DB 삭제 (CASCADE로 diary_images도 함께 삭제)
  const { error } = await supabase.from('diaries').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/')
  redirect('/')
}

// 이미지 레코드 저장 헬퍼
async function saveImageRecords(diaryId: string, images: UploadedImage[]) {
  const supabase = await createClient()
  const records = images.map((img) => ({
    diary_id: diaryId,
    storage_path: img.storage_path,
    public_url: img.public_url,
    file_name: img.file_name,
    file_size: img.file_size,
    mime_type: img.mime_type,
  }))
  await supabase.from('diary_images').insert(records)
}

// 작성자 목록 조회
export async function getAuthors(): Promise<string[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('diaries')
    .select('author_name')
    .order('author_name')

  if (error) return []

  // 중복 제거
  const unique = [...new Set(data.map((d) => d.author_name as string))]
  return unique
}

// 특정 날짜(KST)의 일기 ID 목록 조회 (1개면 바로 이동, 여러 개면 목록 필터링용)
export async function getDiaryIdsByDate(dateStr: string): Promise<string[]> {
  const supabase = await createClient()
  const start = `${dateStr}T00:00:00+09:00`
  const next = new Date(dateStr + 'T00:00:00Z')
  next.setUTCDate(next.getUTCDate() + 1)
  const end = `${next.toISOString().split('T')[0]}T00:00:00+09:00`

  const { data, error } = await supabase
    .from('diaries')
    .select('id')
    .gte('created_at', start)
    .lt('created_at', end)
    .order('created_at', { ascending: true })

  if (error) return []
  return (data ?? []).map((d) => d.id as string)
}

// 특정 월의 일기 존재 날짜 목록 조회 (KST 기준)
export async function getDiaryDates(year: number, month: number): Promise<number[]> {
  const supabase = await createClient()

  // 해당 월의 시작/끝 (KST)
  const start = `${year}-${String(month).padStart(2, '0')}-01T00:00:00+09:00`
  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  const end = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01T00:00:00+09:00`

  const { data, error } = await supabase
    .from('diaries')
    .select('created_at')
    .gte('created_at', start)
    .lt('created_at', end)

  if (error) return []

  // KST 기준으로 날짜(일) 추출 — getUTCDate()로 로컬 타임존 영향 제거
  const days = data.map((d) => {
    const utc = new Date(d.created_at as string)
    const kst = new Date(utc.getTime() + 9 * 60 * 60 * 1000)
    return kst.getUTCDate()
  })

  return [...new Set(days)].sort((a, b) => a - b)
}

// 사이드바 달력용: 일기 + 사진 날짜를 합쳐 도트 표시할 날짜(일) 목록 반환 (KST 기준)
export async function getCalendarDots(year: number, month: number): Promise<number[]> {
  const supabase = await createClient()

  const start = `${year}-${String(month).padStart(2, '0')}-01T00:00:00+09:00`
  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  const end = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01T00:00:00+09:00`

  const [diariesRes, photosRes] = await Promise.all([
    supabase.from('diaries').select('created_at').gte('created_at', start).lt('created_at', end),
    supabase.from('photos').select('created_at').gte('created_at', start).lt('created_at', end),
  ])

  const allRows = [...(diariesRes.data ?? []), ...(photosRes.data ?? [])]

  const days = allRows.map((row) => {
    const utc = new Date(row.created_at as string)
    const kst = new Date(utc.getTime() + 9 * 60 * 60 * 1000)
    return kst.getUTCDate()
  })

  return [...new Set(days)].sort((a, b) => a - b)
}
