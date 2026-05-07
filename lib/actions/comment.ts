'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Comment } from '@/types'

// 해당 일기의 댓글 목록 조회 (오래된순)
export async function getComments(diaryId: string): Promise<Comment[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('diary_id', diaryId)
    .order('created_at', { ascending: true })
  if (error) return []
  return data as Comment[]
}

// 댓글 생성
export async function createComment({
  diary_id,
  author_name,
  content,
}: {
  diary_id: string
  author_name: string
  content: string
}): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from('comments').insert({ diary_id, author_name, content })
  if (error) throw new Error(error.message)
  revalidatePath(`/diary/${diary_id}`)
}

// 댓글 삭제
export async function deleteComment(id: string): Promise<void> {
  const supabase = await createClient()

  // revalidatePath 용도로 diary_id 먼저 조회
  const { data } = await supabase.from('comments').select('diary_id').eq('id', id).single()

  const { error } = await supabase.from('comments').delete().eq('id', id)
  if (error) throw new Error(error.message)

  if (data?.diary_id) {
    revalidatePath(`/diary/${data.diary_id}`)
  }
}
