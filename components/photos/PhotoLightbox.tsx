'use client'

import { useEffect, useCallback } from 'react'
import Image from 'next/image'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import type { CombinedPhoto, Photo } from '@/types'

type LightboxPhoto = Pick<Photo | CombinedPhoto, 'id' | 'public_url' | 'caption'> & {
  source?: 'album' | 'diary'
  diary_title?: string
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[]
  currentIndex: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

export function PhotoLightbox({ photos, currentIndex, onClose, onPrev, onNext }: PhotoLightboxProps) {
  const photo = photos[currentIndex]

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    },
    [onClose, onPrev, onNext],
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [handleKey])

  if (!photo) return null

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center"
      onClick={onClose}
    >
      {/* 닫기 버튼 */}
      <button
        className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors z-10"
        onClick={onClose}
        aria-label="닫기"
      >
        <X className="size-8" />
      </button>

      {/* 이전 버튼 */}
      {currentIndex > 0 && (
        <button
          className="absolute left-3 md:left-6 text-white/80 hover:text-white transition-colors z-10 bg-black/30 rounded-full p-2"
          onClick={(e) => { e.stopPropagation(); onPrev() }}
          aria-label="이전 사진"
        >
          <ChevronLeft className="size-8" />
        </button>
      )}

      {/* 이미지 */}
      <div
        className="relative max-w-[90vw] max-h-[80vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={photo.public_url}
          alt={photo.caption ?? '사진'}
          width={1200}
          height={900}
          className="max-w-[90vw] max-h-[80vh] object-contain rounded"
          priority
        />
      </div>

      {/* 다음 버튼 */}
      {currentIndex < photos.length - 1 && (
        <button
          className="absolute right-3 md:right-6 text-white/80 hover:text-white transition-colors z-10 bg-black/30 rounded-full p-2"
          onClick={(e) => { e.stopPropagation(); onNext() }}
          aria-label="다음 사진"
        >
          <ChevronRight className="size-8" />
        </button>
      )}

      {/* 하단 정보 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-6 py-4 text-white text-center">
        {/* 캡션 */}
        {photo.caption && <p className="text-sm mb-1">{photo.caption}</p>}
        {/* 일기 출처 라벨 */}
        {'source' in photo && photo.source === 'diary' && photo.diary_title && (
          <p className="text-xs text-white/60">일기에서 · {photo.diary_title}</p>
        )}
        {/* 사진 인덱스 */}
        <p className="text-xs text-white/50 mt-1">
          {currentIndex + 1} / {photos.length}
        </p>
      </div>
    </div>
  )
}
