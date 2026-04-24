import { PhotoGrid } from './PhotoGrid'
import type { PhotoDateGroup } from '@/types'

interface DateGroupedPhotosProps {
  groups: PhotoDateGroup[]
}

export function DateGroupedPhotos({ groups }: DateGroupedPhotosProps) {
  if (groups.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
        아직 사진이 없습니다.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {groups.map((group) => (
        <section key={group.date}>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3 px-1">
            {group.dateLabel}
          </h2>
          <PhotoGrid photos={group.photos} showSourceBadge />
        </section>
      ))}
    </div>
  )
}
