'use client'

import { useState, useEffect } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getAuthors } from '@/lib/actions/diary'

interface MobileSearchModalProps {
  open: boolean
  onClose: () => void
}

export function MobileSearchModal({ open, onClose }: MobileSearchModalProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [author, setAuthor] = useState(searchParams.get('author') ?? 'all')
  const [authors, setAuthors] = useState<string[]>([])

  useEffect(() => {
    getAuthors().then(setAuthors).catch(() => setAuthors([]))
  }, [])

  // 검색어 디바운스
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (search) params.set('search', search)
      else params.delete('search')
      params.delete('page')
      router.push(`${pathname}?${params.toString()}`)
    }, 300)
    return () => clearTimeout(timer)
  }, [search, pathname, router, searchParams])

  function handleAuthorChange(value: string) {
    setAuthor(value)
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') params.set('author', value)
    else params.delete('author')
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>검색 / 필터</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 pt-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="제목으로 검색..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>
          <Select value={author} onValueChange={handleAuthorChange}>
            <SelectTrigger>
              <SelectValue placeholder="작성자 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              {authors.map((a) => (
                <SelectItem key={a} value={a}>
                  {a}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </DialogContent>
    </Dialog>
  )
}
