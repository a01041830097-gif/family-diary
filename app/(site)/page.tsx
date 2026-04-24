import { Suspense } from 'react'
import { getDiaries } from '@/lib/actions/diary'
import { getAlbumsByDate } from '@/lib/actions/photos'
import { DiaryListClient } from '@/components/diary/DiaryListClient'
import { AlbumCard } from '@/components/photos/AlbumCard'
import type { GetDiariesParams, Album } from '@/types'

interface HomePageProps {
  searchParams: Promise<{
    page?: string
    sort?: string
    search?: string
    author?: string
    date?: string
  }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams
  const page = Number(params.page ?? 1)
  const sort = (params.sort ?? 'latest') as 'latest' | 'oldest'

  const queryParams: GetDiariesParams = {
    page,
    sort,
    search: params.search,
    author: params.author,
    date: params.date,
  }

  // 일기 목록 + 날짜 필터 시 해당 날짜 앨범 병렬 조회
  const [result, dateAlbums] = await Promise.all([
    getDiaries(queryParams).catch(() => ({
      diaries: [],
      totalCount: 0,
      totalPages: 1,
      currentPage: page,
    })),
    params.date
      ? getAlbumsByDate(params.date).catch(() => [] as Album[])
      : Promise.resolve([] as Album[]),
  ])

  return (
    <div className="p-4 md:p-6 space-y-8">
      <Suspense>
        <DiaryListClient
          diaries={result.diaries}
          totalPages={result.totalPages}
          currentPage={result.currentPage}
          sort={sort}
          searchParams={params}
        />
      </Suspense>

      {/* 날짜 필터 + 해당 날짜에 사진이 있는 앨범 */}
      {params.date && dateAlbums.length > 0 && (
        <section>
          <h2 className="text-base font-semibold mb-3 text-foreground">이 날의 앨범</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {dateAlbums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
