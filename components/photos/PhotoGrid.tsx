'use client'

import { useState, useCallback } from 'react'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { PhotoLightbox } from './PhotoLightbox'
import type { CombinedPhoto } from '@/types'
import { cn } from '@/lib/utils'

interface PhotoGridProps {
  photos: CombinedPhoto[]
  showSourceBadge?: boolean
}

export function PhotoGrid({ photos, showSourceBadge = false }: PhotoGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const openLightbox = useCallback((index: number) => setLightboxIndex(index), [])
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const goPrev = useCallback(() =>
    setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i)), [])
  const goNext = useCallback(() =>
    setLightboxIndex((i) => (i !== null && i < photos.length - 1 ? i + 1 : i)), [photos.length])

  if (photos.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        사진이 없습니다.
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            className={cn(
              'relative aspect-square bg-muted overflow-hidden group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary',
            )}
            onClick={() => openLightbox(idx)}
          >
            <Image
              src={photo.public_url}
              alt={photo.caption ?? '사진'}
              fill
              className="object-cover transition-transform duration-200 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            />
            {/* 일기 출처 뱃지 */}
            {showSourceBadge && photo.source === 'diary' && (
              <div className="absolute top-1 left-1">
                <Badge variant="secondary" className="text-[10px] px-1 py-0 opacity-90">
                  일기에서
                </Badge>
              </div>
            )}
            {/* 캡션 호버 표시 */}
            {photo.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-xs px-2 py-1 translate-y-full group-hover:translate-y-0 transition-transform truncate">
                {photo.caption}
              </div>
            )}
          </button>
        ))}
      </div>

      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={photos}
          currentIndex={lightboxIndex}
          onClose={closeLightbox}
          onPrev={goPrev}
          onNext={goNext}
        />
      )}
    </>
  )
}
