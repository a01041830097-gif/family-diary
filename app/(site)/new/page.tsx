import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { DiaryForm } from '@/components/diary/DiaryForm'

export const metadata = { title: '새 일기 쓰기 — 꼬명이네 가족' }

export default async function NewDiaryPage() {
  const currentUser = await getCurrentUser()
  if (!currentUser) redirect('/login')

  return <DiaryForm currentUser={currentUser} />
}
