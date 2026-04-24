import { notFound, redirect } from 'next/navigation'
import { getDiaryById } from '@/lib/actions/diary'
import { getCurrentUser } from '@/lib/auth'
import { DiaryForm } from '@/components/diary/DiaryForm'

interface EditDiaryPageProps {
  params: Promise<{ id: string }>
}

export const metadata = { title: '일기 수정 — 꼬명이네 가족' }

export default async function EditDiaryPage({ params }: EditDiaryPageProps) {
  const { id } = await params
  const [diary, currentUser] = await Promise.all([getDiaryById(id), getCurrentUser()])

  if (!diary) notFound()
  if (!currentUser) redirect('/login')

  // 본인 글이 아니면 상세 페이지로 되돌림
  if (diary.author_name !== currentUser) redirect(`/diary/${id}`)

  return <DiaryForm diary={diary} isEditMode currentUser={currentUser} />
}
