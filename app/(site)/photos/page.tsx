import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getAlbums, getPhotosByDate } from '@/lib/actions/photos'
import { PhotosPageClient } from '@/components/photos/PhotosPageClient'

export const metadata = { title: '사진첩 — 꼬명이네 가족' }

interface PhotosPageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function PhotosPage({ searchParams }: PhotosPageProps) {
  const [currentUser, params] = await Promise.all([getCurrentUser(), searchParams])
  if (!currentUser) redirect('/login')

  const tab = params.tab === 'dates' ? 'dates' : 'albums'

  const [albums, dateGroups] = await Promise.all([
    getAlbums().catch(() => []),
    tab === 'dates' ? getPhotosByDate().catch(() => []) : Promise.resolve([]),
  ])

  return (
    <Suspense>
      <PhotosPageClient
        albums={albums}
        dateGroups={dateGroups}
        currentUser={currentUser}
        tab={tab}
      />
    </Suspense>
  )
}
