'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { AlbumCard } from './AlbumCard'
import { AlbumCreateDialog } from './AlbumCreateDialog'
import { DateGroupedPhotos } from './DateGroupedPhotos'
import { cn } from '@/lib/utils'
import type { Album, PhotoDateGroup } from '@/types'

interface PhotosPageClientProps {
  albums: Album[]
  dateGroups: PhotoDateGroup[]
  currentUser: string
  tab: 'albums' | 'dates'
}

export function PhotosPageClient({ albums, dateGroups, currentUser, tab }: PhotosPageClientProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function setTab(t: 'albums' | 'dates') {
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', t)
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">📷 사진첩</h1>
        {tab === 'albums' && <AlbumCreateDialog currentUser={currentUser} />}
      </div>

      {/* 탭 */}
      <div className="flex gap-1 mb-6 border-b border-border">
        {(['albums', 'dates'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
              tab === t
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {t === 'albums' ? '앨범' : '날짜별'}
          </button>
        ))}
      </div>

      {/* 탭 콘텐츠 */}
      {tab === 'albums' ? (
        albums.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 gap-3 text-muted-foreground">
            <p className="text-sm">앨범이 없습니다.</p>
            <AlbumCreateDialog currentUser={currentUser} />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        )
      ) : (
        <DateGroupedPhotos groups={dateGroups} />
      )}
    </div>
  )
}
