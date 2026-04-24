import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'

interface DiaryNavigationProps {
  prev: { id: string; title: string } | null
  next: { id: string; title: string } | null
}

export function DiaryNavigation({ prev, next }: DiaryNavigationProps) {
  return (
    <nav className="mt-10 pt-6 border-t border-border flex items-stretch justify-between gap-4">
      {/* 이전 글 */}
      {prev ? (
        <Link
          href={`/diary/${prev.id}`}
          className="flex-1 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="size-4 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs mb-0.5">이전 글</p>
            <p className="font-medium truncate group-hover:text-foreground">{prev.title}</p>
          </div>
        </Link>
      ) : (
        <div className="flex-1" />
      )}

      {/* 다음 글 */}
      {next ? (
        <Link
          href={`/diary/${next.id}`}
          className="flex-1 flex items-center justify-end gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors text-right group"
        >
          <div className="min-w-0">
            <p className="text-xs mb-0.5">다음 글</p>
            <p className="font-medium truncate group-hover:text-foreground">{next.title}</p>
          </div>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      ) : (
        <div className="flex-1" />
      )}
    </nav>
  )
}
