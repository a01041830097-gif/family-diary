'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { createAlbum } from '@/lib/actions/photos'
import { toast } from 'sonner'

interface AlbumCreateDialogProps {
  currentUser: string
}

export function AlbumCreateDialog({ currentUser }: AlbumCreateDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleCreate() {
    if (!title.trim()) return
    setLoading(true)
    try {
      const { id } = await createAlbum(title.trim(), currentUser)
      toast.success('앨범이 만들어졌습니다.')
      setOpen(false)
      setTitle('')
      router.push(`/photos/album/${id}`)
    } catch {
      toast.error('앨범 생성에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="size-4" />새 앨범 만들기
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>새 앨범 만들기</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 pt-2">
          <Input
            placeholder="앨범 이름을 입력하세요"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              취소
            </Button>
            <Button onClick={handleCreate} disabled={!title.trim() || loading}>
              {loading ? '생성 중...' : '만들기'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
