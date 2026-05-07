'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { ko } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { createComment, deleteComment } from '@/lib/actions/comment'
import { formatDateShort } from '@/lib/utils'
import type { Comment } from '@/types'

interface CommentSectionProps {
  diaryId: string
  initialComments: Comment[]
  currentUser: string | null
}

export function CommentSection({ diaryId, initialComments, currentUser }: CommentSectionProps) {
  const [comments, setComments] = useState(initialComments)
  const [content, setContent] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  // router.refresh() 후 서버에서 새 데이터 수신 시 동기화
  useEffect(() => {
    setComments(initialComments)
  }, [initialComments])

  function formatTime(dateStr: string): string {
    const date = parseISO(dateStr)
    const diffMs = Date.now() - date.getTime()
    if (diffMs < 24 * 60 * 60 * 1000) {
      return formatDistanceToNow(date, { addSuffix: true, locale: ko })
    }
    return formatDateShort(dateStr)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed || !currentUser) return

    setContent('')
    startTransition(async () => {
      await createComment({ diary_id: diaryId, author_name: currentUser, content: trimmed })
      router.refresh()
    })
  }

  function handleDelete(commentId: string) {
    // 낙관적 삭제
    setComments((prev) => prev.filter((c) => c.id !== commentId))
    startTransition(async () => {
      await deleteComment(commentId)
      router.refresh()
    })
  }

  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="text-base font-semibold text-foreground mb-6">댓글 {comments.length}개</h2>

      {/* 댓글 목록 */}
      {comments.length > 0 && (
        <ul className="space-y-3 mb-8">
          {comments.map((comment) => (
            <li key={comment.id} className="bg-muted/50 rounded-lg px-4 py-3">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">{comment.author_name}</span>
                  <span className="text-xs text-muted-foreground">{formatTime(comment.created_at)}</span>
                </div>
                {currentUser === comment.author_name && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-6 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(comment.id)}
                    disabled={isPending}
                  >
                    <X className="size-3" />
                  </Button>
                )}
              </div>
              <p className="text-sm text-foreground whitespace-pre-wrap">{comment.content}</p>
            </li>
          ))}
        </ul>
      )}

      {/* 댓글 작성 폼 */}
      {currentUser && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="댓글을 남겨보세요..."
            rows={3}
            disabled={isPending}
            className="resize-none"
          />
          <div className="flex justify-end">
            <Button type="submit" disabled={!content.trim() || isPending}>
              등록
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
