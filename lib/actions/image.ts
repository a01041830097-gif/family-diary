'use server'

import { createServiceClient } from '@/lib/supabase/server'
import { v4 as uuidv4 } from 'uuid'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/lib/constants'
import type { UploadedImage } from '@/types'

// 이미지 업로드
export async function uploadImage(formData: FormData): Promise<UploadedImage> {
  const file = formData.get('file') as File | null

  if (!file) {
    throw new Error('파일이 없습니다.')
  }

  // 파일 타입 검증
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('JPG, PNG, GIF, WebP 형식만 업로드할 수 있습니다.')
  }

  // 파일 크기 검증
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('파일 크기는 20MB를 초과할 수 없습니다.')
  }

  const supabase = await createServiceClient()

  // 경로: {year}/{month}/{uuid}.{ext}
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const ext = file.name.split('.').pop() ?? 'jpg'
  const storagePath = `${year}/${month}/${uuidv4()}.${ext}`

  const arrayBuffer = await file.arrayBuffer()
  const buffer = new Uint8Array(arrayBuffer)

  const { error } = await supabase.storage
    .from('wediary-images')
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    })

  if (error) {
    throw new Error(`업로드 실패: ${error.message}`)
  }

  // 공개 URL 조회
  const { data: urlData } = supabase.storage.from('wediary-images').getPublicUrl(storagePath)

  return {
    public_url: urlData.publicUrl,
    storage_path: storagePath,
    file_name: file.name,
    file_size: file.size,
    mime_type: file.type,
  }
}

// 이미지 삭제
export async function deleteImage(storagePath: string): Promise<void> {
  const supabase = await createServiceClient()
  await supabase.storage.from('wediary-images').remove([storagePath])
}
