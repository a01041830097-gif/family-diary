import { notFound, redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { getAlbumById, getPhotosByAlbum } from '@/lib/actions/photos'
import { AlbumDetailClient } from '@/components/photos/AlbumDetailClient'
import type { Metadata } from 'next'

interface AlbumPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: AlbumPageProps): Promise<Metadata> {
  const { id } = await params
  const album = await getAlbumById(id)
  return { title: album ? `${album.title} — 꼬명이네 가족` : '앨범' }
}

export default async function AlbumPage({ params }: AlbumPageProps) {
  const { id } = await params
  const [album, currentUser, photos] = await Promise.all([
    getAlbumById(id),
    getCurrentUser(),
    getPhotosByAlbum(id),
  ])

  if (!album) notFound()
  if (!currentUser) redirect('/login')

  const isOwner = album.author_name === currentUser

  return (
    <AlbumDetailClient
      album={album}
      initialPhotos={photos}
      currentUser={currentUser}
      isOwner={isOwner}
    />
  )
}
