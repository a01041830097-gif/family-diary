import { notFound } from 'next/navigation'
import { getDiaryById, getAdjacentDiaries } from '@/lib/actions/diary'
import { getComments } from '@/lib/actions/comment'
import { getCurrentUser } from '@/lib/auth'
import { DiaryDetail } from '@/components/diary/DiaryDetail'
import type { Metadata } from 'next'

interface DiaryPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: DiaryPageProps): Promise<Metadata> {
  const { id } = await params
  const diary = await getDiaryById(id)
  return {
    title: diary ? `${diary.title} — 꼬명이네 가족` : '일기',
  }
}

export default async function DiaryPage({ params }: DiaryPageProps) {
  const { id } = await params

  const [diary, currentUser] = await Promise.all([getDiaryById(id), getCurrentUser()])
  if (!diary) notFound()

  const [adjacent, comments] = await Promise.all([
    getAdjacentDiaries(diary.created_at).catch(() => ({ prev: null, next: null })),
    getComments(id),
  ])

  const isOwner = !!currentUser && currentUser === diary.author_name

  return (
    <DiaryDetail
      diary={diary}
      adjacent={adjacent}
      isOwner={isOwner}
      currentUser={currentUser}
      comments={comments}
    />
  )
}
