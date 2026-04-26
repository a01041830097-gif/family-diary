'use client'

import { useState, useCallback, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'
import { ArrowLeft, Plus, Trash2, Pencil, Check, X, CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { PhotoLightbox } from './PhotoLightbox'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { savePhotoRecord, deletePhoto, updatePhotoCaption, deleteAlbum } from '@/lib/actions/photos'
import { uploadFileToStorage } from '@/lib/supabase/storage'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import type { Album, Photo } from '@/types'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface AlbumDetailClientProps {
  album: Album
  initialPhotos: Photo[]
  currentUser: string
  isOwner: boolean
}

export function AlbumDetailClient({
  album,
  initialPhotos,
  currentUser,
  isOwner,
}: AlbumDetailClientProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<{ current: number; total: number } | null>(null)
  const [editingCaption, setEditingCaption] = useState<string | null>(null)
  const [captionDraft, setCaptionDraft] = useState('')

  // 사진 날짜 피커
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const [photoDate, setPhotoDate] = useState<Date>(today)
  const [calendarOpen, setCalendarOpen] = useState(false)

  // 라이트박스
  const openLightbox = useCallback((i: number) => setLightboxIndex(i), [])
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const goPrev = useCallback(() => setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i)), [])
  const goNext = useCallback(
    () => setLightboxIndex((i) => (i !== null && i < photos.length - 1 ? i + 1 : i)),
    [photos.length],
  )

  // 사진 업로드 (한 장씩 순차 처리)
  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return

    for (const f of files) {
      if (!ALLOWED_IMAGE_TYPES.includes(f.type)) {
        toast.error(`${f.name}: JPG, PNG, GIF, WebP 형식만 업로드할 수 있습니다.`)
        return
      }
      if (f.size > MAX_IMAGE_SIZE) {
        toast.error(`${f.name}: 20MB를 초과할 수 없습니다.`)
        return
      }
    }

    setUploading(true)
    setUploadProgress({ current: 0, total: files.length })
    const uploaded: Photo[] = []

    // 선택한 날짜(KST) + 현재 시각 조합 → UTC ISO 문자열
    const dateStr = format(photoDate, 'yyyy-MM-dd')
    const now = new Date()
    const [y, m, d] = dateStr.split('-').map(Number)
    const kstMidnightUtc = Date.UTC(y, m - 1, d, 0, 0, 0) - 9 * 60 * 60 * 1000
    const kstNowSec = ((now.getUTCHours() + 9) % 24) * 3600 + now.getUTCMinutes() * 60 + now.getUTCSeconds()
    const createdAt = new Date(kstMidnightUtc + kstNowSec * 1000).toISOString()

    try {
      for (let i = 0; i < files.length; i++) {
        setUploadProgress({ current: i + 1, total: files.length })

        // Step 1: 브라우저 → Supabase Storage 직접 업로드 (서버리스 함수 크기 제한 우회)
        const storageResult = await uploadFileToStorage(files[i], 'photos')

        // Step 2: 메타데이터만 Server Action으로 DB 저장
        const photo = await savePhotoRecord({
          albumId: album.id,
          authorName: currentUser,
          storagePath: storageResult.storagePath,
          publicUrl: storageResult.publicUrl,
          fileName: storageResult.fileName,
          fileSize: storageResult.fileSize,
          mimeType: storageResult.mimeType,
          createdAt,
        })
        uploaded.push(photo)
        setPhotos((prev) => [...prev, photo])
      }
      toast.success(`${uploaded.length}장 업로드 완료!`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '업로드 실패')
    } finally {
      setUploading(false)
      setUploadProgress(null)
      e.target.value = ''
    }
  }

  // 사진 삭제
  async function handleDeletePhoto(photoId: string) {
    try {
      await deletePhoto(photoId, currentUser)
      setPhotos((prev) => prev.filter((p) => p.id !== photoId))
      toast.success('사진이 삭제되었습니다.')
      if (lightboxIndex !== null) closeLightbox()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '삭제 실패')
    }
  }

  // 앨범 삭제
  async function handleDeleteAlbum() {
    try {
      await deleteAlbum(album.id, currentUser)
      toast.success('앨범이 삭제되었습니다.')
      router.push('/photos')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '삭제 실패')
    }
  }

  // 캡션 저장
  async function handleSaveCaption(photoId: string) {
    await updatePhotoCaption(photoId, captionDraft)
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, caption: captionDraft || null } : p)),
    )
    setEditingCaption(null)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" asChild className="gap-1 text-muted-foreground">
          <Link href="/photos">
            <ArrowLeft className="size-4" />
            사진첩
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          {/* 사진 날짜 선택 */}
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                className={cn('gap-1.5 font-normal text-xs')}
              >
                <CalendarIcon className="size-3.5 text-muted-foreground" />
                {format(photoDate, 'yyyy.MM.dd', { locale: ko })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={photoDate}
                onSelect={(date) => {
                  if (date) {
                    setPhotoDate(date)
                    setCalendarOpen(false)
                  }
                }}
                disabled={(date) => date > today}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* 사진 추가 버튼 */}
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="gap-2"
            size="sm"
          >
            <Plus className="size-4" />
            {uploadProgress
              ? `${uploadProgress.current}/${uploadProgress.total}장 업로드 중...`
              : '사진 추가'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(',')}
            multiple
            className="hidden"
            onChange={handleUpload}
          />

          {/* 앨범 삭제 (생성자만) */}
          {isOwner && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                  <Trash2 className="size-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>앨범을 삭제하시겠습니까?</AlertDialogTitle>
                  <AlertDialogDescription>
                    &ldquo;{album.title}&rdquo; 앨범과 모든 사진이 삭제됩니다. 복구할 수 없습니다.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAlbum}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    삭제
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {/* 앨범 제목 */}
      <h1 className="text-2xl font-bold mb-1">{album.title}</h1>
      <p className="text-sm text-muted-foreground mb-6">
        {photos.length}장 · {album.author_name}
      </p>

      {/* 사진 그리드 */}
      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 gap-3 text-muted-foreground">
          <p className="text-sm">사진이 없습니다. 사진을 추가해 보세요!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1">
          {photos.map((photo, idx) => (
            <div key={photo.id} className="flex flex-col">
              {/* button 안에 button 중첩 금지 — 외부를 div로 처리 */}
              <div
                className="relative aspect-square bg-muted overflow-hidden group cursor-pointer"
                onClick={() => openLightbox(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openLightbox(idx)}
              >
                <Image
                  src={photo.public_url}
                  alt={photo.caption ?? '사진'}
                  fill
                  className="object-cover transition-transform duration-200 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
                {/* 본인 사진 삭제 버튼 */}
                {photo.author_name === currentUser && (
                  <button
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeletePhoto(photo.id)
                    }}
                    title="삭제"
                  >
                    <Trash2 className="size-3" />
                  </button>
                )}
              </div>

              {/* 캡션 */}
              <div className="px-1 py-1">
                {editingCaption === photo.id ? (
                  <div className="flex items-center gap-1">
                    <Input
                      value={captionDraft}
                      onChange={(e) => setCaptionDraft(e.target.value)}
                      className="h-6 text-xs px-1"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveCaption(photo.id)
                        if (e.key === 'Escape') setEditingCaption(null)
                      }}
                    />
                    <button onClick={() => handleSaveCaption(photo.id)} className="text-primary">
                      <Check className="size-3" />
                    </button>
                    <button onClick={() => setEditingCaption(null)} className="text-muted-foreground">
                      <X className="size-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    className={cn(
                      'w-full text-left text-xs flex items-center gap-1 group/caption',
                      photo.caption ? 'text-foreground' : 'text-muted-foreground/50',
                    )}
                    onClick={() => {
                      setEditingCaption(photo.id)
                      setCaptionDraft(photo.caption ?? '')
                    }}
                  >
                    <span className="truncate">
                      {photo.caption ?? '캡션 추가...'}
                    </span>
                    <Pencil className="size-2.5 shrink-0 opacity-0 group-hover/caption:opacity-60 transition-opacity" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 완료 버튼 */}
      <div className="mt-8 flex justify-center">
        <Button variant="outline" asChild>
          <Link href="/photos">완료</Link>
        </Button>
      </div>

      {/* 라이트박스 */}
      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={photos}
          currentIndex={lightboxIndex}
          onClose={closeLightbox}
          onPrev={goPrev}
          onNext={goNext}
        />
      )}
    </div>
  )
}
