'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface AuthorFilterProps {
  authors: string[]
}

export function AuthorFilter({ authors }: AuthorFilterProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentAuthor = searchParams.get('author') ?? 'all'

  function handleChange(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set('author', value)
    } else {
      params.delete('author')
    }
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <Select value={currentAuthor} onValueChange={handleChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="작성자 선택" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">전체</SelectItem>
        {authors.map((author) => (
          <SelectItem key={author} value={author}>
            {author}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
