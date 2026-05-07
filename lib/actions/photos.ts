'use server'

import { createClient, createServiceClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Album, Photo, CombinedPhoto, PhotoDateGroup } from '@/types'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

// ── 앨범 ──────────────────────────────────────────────────

// 특정 날짜(KST)에 사진이 업로드된 앨범 목록 조회 (메인 페이지 날짜 필터에서 사용)
export async function getAlbumsByDate(dateStr: string): Promise<Album[]> {
  const supabase = await createClient()

  const start = `${dateStr}T00:00:00+09:00`
  // 다음 날 계산 (월말/연말 처리)
  const base = new Date(dateStr + 'T00:00:00Z')
  base.setUTCDate(base.getUTCDate() + 1)
  const end = `${base.toISOString().split('T')[0]}T00:00:00+09:00`

  const { data: photoRows } = await supabase
    .from('photos')
    .select('album_id')
    .gte('created_at', start)
    .lt('created_at', end)
    .not('album_id', 'is', null)

  if (!photoRows || photoRows.length === 0) return []

  const albumIds = [...new Set(photoRows.map((p) => p.album_id as string))]

  const { data: albums } = await supabase
    .from('albums')
    .select('*, photos(count)')
    .in('id', albumIds)
    .order('created_at', { ascending: false })

  if (!albums) return []

  return albums.map((row) => ({
    id: row.id as string,
    title: row.title as string,
    cover_image_url: row.cover_image_url as string | null,
    author_name: row.author_name as string,
    created_at: row.created_at as string,
    photo_count: (row.photos as { count: number }[])?.[0]?.count ?? 0,
  }))
}

// 앨범 목록 조회 — 가장 최근 사진 날짜 기준 내림차순 정렬
export async function getAlbums(): Promise<Album[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('albums')
    .select('*, photos(created_at)')

  if (error) return []

  // 앨범별 가장 최근 photos.created_at 계산 후 정렬
  // 사진이 없는 앨범은 albums.created_at을 fallback으로 사용
  const withLatest = (data ?? []).map((row) => {
    const photos = (row.photos as { created_at: string }[]) ?? []
    const latestPhotoAt =
      photos.length > 0
        ? photos.reduce((max, p) => (p.created_at > max ? p.created_at : max), '')
        : (row.created_at as string)
    return { row, latestPhotoAt, photoCount: photos.length }
  })

  withLatest.sort((a, b) => b.latestPhotoAt.localeCompare(a.latestPhotoAt))

  return withLatest.map(({ row, photoCount }) => ({
    id: row.id as string,
    title: row.title as string,
    cover_image_url: row.cover_image_url as string | null,
    author_name: row.author_name as string,
    created_at: row.created_at as string,
    photo_count: photoCount,
  }))
}

// 앨범 단건 조회
export async function getAlbumById(id: string): Promise<Album | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('albums')
    .select('*, photos(count)')
    .eq('id', id)
    .single()

  if (error || !data) return null

  return {
    id: data.id as string,
    title: data.title as string,
    cover_image_url: data.cover_image_url as string | null,
    author_name: data.author_name as string,
    created_at: data.created_at as string,
    photo_count: (data.photos as { count: number }[])?.[0]?.count ?? 0,
  }
}

// 앨범 생성
export async function createAlbum(title: string, authorName: string): Promise<{ id: string }> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('albums')
    .insert({ title: title.trim(), author_name: authorName })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  revalidatePath('/photos')
  return { id: data.id as string }
}

// 앨범 삭제 (생성자만, Storage 파일 포함)
export async function deleteAlbum(albumId: string, currentUser: string): Promise<void> {
  const supabase = await createClient()
  const serviceClient = await createServiceClient()

  const album = await getAlbumById(albumId)
  if (!album) throw new Error('앨범을 찾을 수 없습니다.')
  if (album.author_name !== currentUser) throw new Error('삭제 권한이 없습니다.')

  // 앨범 내 사진 Storage 경로 조회
  const { data: photos } = await supabase
    .from('photos')
    .select('storage_path')
    .eq('album_id', albumId)

  if (photos && photos.length > 0) {
    await serviceClient.storage
      .from('wediary-images')
      .remove(photos.map((p) => p.storage_path as string))
  }

  // DB 삭제 (CASCADE로 photos도 삭제)
  await supabase.from('albums').delete().eq('id', albumId)
  revalidatePath('/photos')
}

// ── 사진 ──────────────────────────────────────────────────

// 앨범 내 사진 목록
export async function getPhotosByAlbum(albumId: string): Promise<Photo[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('album_id', albumId)
    .order('created_at', { ascending: true })

  if (error) return []
  return data as Photo[]
}

// 날짜별 사진 그룹 (photos 테이블 + diary_images 테이블 통합)
export async function getPhotosByDate(): Promise<PhotoDateGroup[]> {
  const supabase = await createClient()

  const [photosRes, diaryImagesRes] = await Promise.all([
    supabase
      .from('photos')
      .select('id, album_id, caption, storage_path, public_url, file_name, file_size, mime_type, author_name, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('diary_images')
      .select('id, diary_id, storage_path, public_url, file_name, file_size, mime_type, created_at, diaries(title, author_name)')
      .order('created_at', { ascending: false }),
  ])

  const combined: CombinedPhoto[] = []

  // photos 테이블 항목
  for (const p of (photosRes.data ?? [])) {
    combined.push({
      id: p.id as string,
      public_url: p.public_url as string,
      storage_path: p.storage_path as string,
      caption: p.caption as string | null,
      author_name: p.author_name as string,
      created_at: p.created_at as string,
      source: 'album',
      album_id: p.album_id as string | undefined,
    })
  }

  // diary_images 테이블 항목
  for (const d of (diaryImagesRes.data ?? [])) {
    const diary = (d.diaries as unknown) as { title: string; author_name: string } | null
    combined.push({
      id: `diary-${d.id as string}`,
      public_url: d.public_url as string,
      storage_path: d.storage_path as string,
      caption: null,
      author_name: diary?.author_name ?? '',
      created_at: d.created_at as string,
      source: 'diary',
      diary_id: d.diary_id as string,
      diary_title: diary?.title,
    })
  }

  // KST 날짜별 그룹핑
  const groupMap = new Map<string, CombinedPhoto[]>()
  for (const photo of combined) {
    const utc = new Date(photo.created_at)
    const kst = new Date(utc.getTime() + 9 * 60 * 60 * 1000)
    const dateKey = kst.toISOString().slice(0, 10) // YYYY-MM-DD
    if (!groupMap.has(dateKey)) groupMap.set(dateKey, [])
    groupMap.get(dateKey)!.push(photo)
  }

  // 날짜 내림차순 정렬
  const sorted = [...groupMap.entries()].sort(([a], [b]) => b.localeCompare(a))

  return sorted.map(([date, photos]) => ({
    date,
    dateLabel: format(new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))), 'yyyy년 MM월 dd일', { locale: ko }),
    photos,
  }))
}

// 사진 메타데이터 DB 저장 (Storage 업로드는 클라이언트에서 직접 처리)
export async function savePhotoRecord(input: {
  albumId: string
  authorName: string
  storagePath: string
  publicUrl: string
  fileName: string
  fileSize: number
  mimeType: string
  createdAt?: string  // ISO 문자열 — 날짜 선택 시 전달
}): Promise<Photo> {
  const supabase = await createClient()

  const { data: photo, error } = await supabase
    .from('photos')
    .insert({
      album_id: input.albumId,
      caption: null,
      storage_path: input.storagePath,
      public_url: input.publicUrl,
      file_name: input.fileName,
      file_size: input.fileSize,
      mime_type: input.mimeType,
      author_name: input.authorName,
      ...(input.createdAt ? { created_at: input.createdAt } : {}),
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  // 앨범 커버가 없으면 첫 사진을 커버로 설정
  const album = await getAlbumById(input.albumId)
  if (!album?.cover_image_url) {
    await supabase
      .from('albums')
      .update({ cover_image_url: input.publicUrl })
      .eq('id', input.albumId)
  }

  revalidatePath(`/photos/album/${input.albumId}`)
  revalidatePath('/photos')
  return photo as Photo
}

// 사진 삭제 (본인만)
export async function deletePhoto(photoId: string, currentUser: string): Promise<void> {
  const supabase = await createClient()
  const serviceClient = await createServiceClient()

  const { data: photo, error } = await supabase
    .from('photos')
    .select('*')
    .eq('id', photoId)
    .single()

  if (error || !photo) throw new Error('사진을 찾을 수 없습니다.')
  if ((photo.author_name as string) !== currentUser) throw new Error('삭제 권한이 없습니다.')

  await serviceClient.storage.from('wediary-images').remove([photo.storage_path as string])
  await supabase.from('photos').delete().eq('id', photoId)

  const albumId = photo.album_id as string | null
  if (albumId) {
    // 삭제 후 커버 사진 갱신
    const { data: remaining } = await supabase
      .from('photos')
      .select('public_url')
      .eq('album_id', albumId)
      .order('created_at', { ascending: true })
      .limit(1)
    await supabase
      .from('albums')
      .update({ cover_image_url: remaining?.[0]?.public_url ?? null })
      .eq('id', albumId)
    revalidatePath(`/photos/album/${albumId}`)
  }
  revalidatePath('/photos')
}

// 캡션 수정
export async function updatePhotoCaption(photoId: string, caption: string): Promise<void> {
  const supabase = await createClient()
  await supabase.from('photos').update({ caption: caption || null }).eq('id', photoId)
}
