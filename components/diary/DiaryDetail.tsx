import Link from 'next/link'
import { ArrowLeft, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { DiaryWithImages, Comment } from '@/types'
import { formatDateDetail, getEmotion, getWeather } from '@/lib/utils'
import { DeleteDialog } from './DeleteDialog'
import { DiaryNavigation } from './DiaryNavigation'
import { CommentSection } from './CommentSection'

interface DiaryDetailProps {
  diary: DiaryWithImages
  adjacent: {
    prev: { id: string; title: string } | null
    next: { id: string; title: string } | null
  }
  isOwner: boolean
  currentUser: string | null
  comments: Comment[]
}

export function DiaryDetail({ diary, adjacent, isOwner, currentUser, comments }: DiaryDetailProps) {
  const emotion = getEmotion(diary.emotion)
  const weather = getWeather(diary.weather)

  return (
    <article className="max-w-3xl mx-auto px-4 py-6">
      {/* 뒤로가기 + 액션 버튼 */}
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" asChild className="gap-1 text-muted-foreground">
          <Link href="/">
            <ArrowLeft className="size-4" />
            목록으로
          </Link>
        </Button>

        {/* 본인 글일 때만 수정/삭제 버튼 표시 */}
        {isOwner && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" asChild title="수정">
              <Link href={`/diary/${diary.id}/edit`}>
                <Pencil className="size-4" />
              </Link>
            </Button>
            <DeleteDialog diaryId={diary.id} diaryTitle={diary.title} />
          </div>
        )}
      </div>

      {/* 메타 정보 */}
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-foreground mb-3">{diary.title}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{diary.author_name}</span>
          <span>{formatDateDetail(diary.created_at)}</span>
          {emotion && (
            <span className="flex items-center gap-1">
              {emotion.emoji} {emotion.label}
            </span>
          )}
          {weather && (
            <span className="flex items-center gap-1">
              {weather.emoji} {weather.label}
            </span>
          )}
        </div>
      </header>

      {/* 구분선 */}
      <hr className="border-border mb-6" />

      {/* 본문 */}
      <div
        className="prose prose-sm dark:prose-invert max-w-none"
        dangerouslySetInnerHTML={{ __html: diary.content }}
      />

      {/* 댓글 */}
      <CommentSection diaryId={diary.id} initialComments={comments} currentUser={currentUser} />

      {/* 이전/다음 글 */}
      <DiaryNavigation prev={adjacent.prev} next={adjacent.next} />
    </article>
  )
}
