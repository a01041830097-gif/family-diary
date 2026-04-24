'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { useCallback, useState } from 'react'
import { EditorToolbar } from './EditorToolbar'
import { uploadImage } from '@/lib/actions/image'
import { toast } from 'sonner'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface TiptapEditorProps {
  content?: string
  onChange: (html: string) => void
  placeholder?: string
}

export function TiptapEditor({ content = '', onChange, placeholder = '내용을 입력하세요...' }: TiptapEditorProps) {
  const [isDragging, setIsDragging] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full rounded-md',
        },
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm dark:prose-invert max-w-none min-h-[400px] p-4 focus:outline-none',
      },
    },
    immediatelyRender: false,
  })

  // 이미지를 에디터 커서 위치에 삽입
  const insertImage = useCallback((url: string) => {
    editor?.chain().focus().setImage({ src: url }).run()
  }, [editor])

  // 이미지 파일 업로드 공통 처리
  async function handleImageUpload(file: File) {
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
      insertImage(result.public_url)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '이미지 업로드에 실패했습니다.')
    }
  }

  // 드래그 앤 드롭 처리
  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave() {
    setIsDragging(false)
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('image/'),
    )

    for (const file of files) {
      await handleImageUpload(file)
    }
  }

  // 복사/붙여넣기 처리
  async function handlePaste(e: React.ClipboardEvent) {
    const items = Array.from(e.clipboardData.items)
    const imageItems = items.filter((item) => item.type.startsWith('image/'))

    if (imageItems.length === 0) return

    e.preventDefault()

    for (const item of imageItems) {
      const file = item.getAsFile()
      if (file) await handleImageUpload(file)
    }
  }

  if (!editor) return null

  return (
    <div
      className={cn(
        'border border-border rounded-md overflow-hidden transition-colors',
        isDragging && 'border-dashed border-2 border-primary bg-primary/5',
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onPaste={handlePaste}
    >
      <EditorToolbar editor={editor} onImageInsert={insertImage} />
      <EditorContent editor={editor} />
      {!editor.getText() && (
        <div className="absolute pointer-events-none p-4 text-muted-foreground text-sm">
          {placeholder}
        </div>
      )}
    </div>
  )
}
