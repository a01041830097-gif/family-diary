import Link from 'next/link'
import Image from 'next/image'
import { ImageIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { Album } from '@/types'

interface AlbumCardProps {
  album: Album
}

export function AlbumCard({ album }: AlbumCardProps) {
  return (
    <Link href={`/photos/album/${album.id}`}>
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        {/* 커버 사진 */}
        <div className="relative aspect-square bg-muted">
          {album.cover_image_url ? (
            <Image
              src={album.cover_image_url}
              alt={album.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground/30">
              <ImageIcon className="size-12" />
            </div>
          )}
        </div>
        <CardContent className="p-3">
          <p className="font-semibold text-sm truncate">{album.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {album.photo_count ?? 0}장 · {album.author_name}
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
