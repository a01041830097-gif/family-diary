'use client'

import type { Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  ImageIcon,
  Palette,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { useRef, useState } from 'react'
import { uploadImage } from '@/lib/actions/image'
import { toast } from 'sonner'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/lib/constants'

// Tailwind 클래스는 정적 문자열로 명시 → JIT 포함 보장
const TEXT_COLORS = [
  { label: '검정', hex: '#000000', tw: 'bg-black' },
  { label: '빨강', hex: '#ef4444', tw: 'bg-red-500' },
  { label: '주황', hex: '#f97316', tw: 'bg-orange-500' },
  { label: '노랑', hex: '#eab308', tw: 'bg-yellow-500' },
  { label: '초록', hex: '#22c55e', tw: 'bg-green-500' },
  { label: '파랑', hex: '#3b82f6', tw: 'bg-blue-500' },
  { label: '보라', hex: '#8b5cf6', tw: 'bg-violet-500' },
  { label: '분홍', hex: '#ec4899', tw: 'bg-pink-500' },
  { label: '회색', hex: '#6b7280', tw: 'bg-gray-500' },
] as const

type ColorHex = (typeof TEXT_COLORS)[number]['hex']
type ColorTw = (typeof TEXT_COLORS)[number]['tw']

function getColorTw(hex: string | undefined): ColorTw | 'bg-foreground/40' {
  return TEXT_COLORS.find((c) => c.hex === hex)?.tw ?? 'bg-foreground/40'
}

interface EditorToolbarProps {
  editor: Editor
  onImageInsert: (url: string) => void
}

export function EditorToolbar({ editor, onImageInsert }: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [colorOpen, setColorOpen] = useState(false)

  const currentColor = editor.getAttributes('textStyle').color as ColorHex | undefined

  const tools = [
    {
      label: 'B',
      icon: Bold,
      action: () => editor.chain().focus().toggleBold().run(),
      active: () => editor.isActive('bold'),
    },
    {
      label: 'I',
      icon: Italic,
      action: () => editor.chain().focus().toggleItalic().run(),
      active: () => editor.isActive('italic'),
    },
    {
      label: 'S',
      icon: Strikethrough,
      action: () => editor.chain().focus().toggleStrike().run(),
      active: () => editor.isActive('strike'),
    },
    {
      label: 'H1',
      icon: Heading1,
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      active: () => editor.isActive('heading', { level: 1 }),
    },
    {
      label: 'H2',
      icon: Heading2,
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: () => editor.isActive('heading', { level: 2 }),
    },
    {
      label: 'H3',
      icon: Heading3,
      action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      active: () => editor.isActive('heading', { level: 3 }),
    },
    {
      label: 'UL',
      icon: List,
      action: () => editor.chain().focus().toggleBulletList().run(),
      active: () => editor.isActive('bulletList'),
    },
    {
      label: 'OL',
      icon: ListOrdered,
      action: () => editor.chain().focus().toggleOrderedList().run(),
      active: () => editor.isActive('orderedList'),
    },
    {
      label: '인용',
      icon: Quote,
      action: () => editor.chain().focus().toggleBlockquote().run(),
      active: () => editor.isActive('blockquote'),
    },
    {
      label: '구분선',
      icon: Minus,
      action: () => editor.chain().focus().setHorizontalRule().run(),
      active: () => false,
    },
  ]

  async function handleImageFile(file: File) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error('JPG, PNG, GIF, WebP 형식만 업로드할 수 있습니다.')
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('파일 크기는 20MB를 초과할 수 없습니다.')
      return
    }

    const formData = new FormData()
    formData.append('file', file)

    try {
      const result = await uploadImage(formData)
      onImageInsert(result.public_url)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '이미지 업로드에 실패했습니다.')
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleImageFile(file)
    e.target.value = ''
  }

  return (
    <div className="flex flex-wrap gap-1 p-2 border-b border-border bg-muted/30 rounded-t-md">
      {tools.map((tool) => {
        const Icon = tool.icon
        return (
          <Button
            key={tool.label}
            type="button"
            variant="ghost"
            size="sm"
            className={cn(
              'h-8 px-2 text-xs',
              tool.active() && 'bg-accent text-accent-foreground',
            )}
            onClick={tool.action}
            title={tool.label}
          >
            <Icon className="size-4" />
          </Button>
        )
      })}

      {/* 이미지 업로드 버튼 */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 px-2"
        onClick={() => fileInputRef.current?.click()}
        title="이미지 업로드"
      >
        <ImageIcon className="size-4" />
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(',')}
        className="hidden"
        onChange={handleFileChange}
      />

      {/* 글자색 피커 */}
      <Popover open={colorOpen} onOpenChange={setColorOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn('h-8 px-2 flex flex-col items-center gap-0', colorOpen && 'bg-accent text-accent-foreground')}
            title="글자색"
          >
            <Palette className="size-3.5" />
            {/* 현재 선택된 색상 인디케이터 */}
            <span className={cn('h-0.5 w-4 rounded-full', getColorTw(currentColor))} />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3" align="start" side="bottom">
          <p className="text-xs text-muted-foreground mb-2">글자색</p>
          <div className="grid grid-cols-5 gap-1.5">
            {TEXT_COLORS.map((color) => (
              <button
                key={color.hex}
                type="button"
                title={color.label}
                className={cn(
                  'size-6 rounded-md transition-all hover:scale-110',
                  color.tw,
                  currentColor === color.hex && 'ring-2 ring-offset-1 ring-primary',
                )}
                onClick={() => {
                  editor.chain().focus().setColor(color.hex).run()
                  setColorOpen(false)
                }}
              />
            ))}
            {/* 기본색으로 되돌리기 */}
            <button
              type="button"
              title="기본색으로"
              className={cn(
                'size-6 rounded-md border border-border bg-background flex items-center justify-center transition-all hover:scale-110',
                !currentColor && 'ring-2 ring-offset-1 ring-primary',
              )}
              onClick={() => {
                editor.chain().focus().unsetColor().run()
                setColorOpen(false)
              }}
            >
              <X className="size-3 text-muted-foreground" />
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
