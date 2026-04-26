import { createClient } from '@/lib/supabase/client'
import { v4 as uuidv4 } from 'uuid'
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '@/lib/constants'

export interface StorageUploadResult {
  storagePath: string
  publicUrl: string
  fileName: string
  fileSize: number
  mimeType: string
}

/**
 * 브라우저에서 직접 Supabase Storage에 업로드.
 * Vercel 서버리스 함수 크기 제한을 우회하기 위해 Server Action을 거치지 않는다.
 *
 * @param file   업로드할 파일
 * @param folder 저장 경로 접두사 ('photos' → photos/YYYY/MM/uuid.ext, '' → YYYY/MM/uuid.ext)
 */
export async function uploadFileToStorage(
  file: File,
  folder: 'photos' | '',
): Promise<StorageUploadResult> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('JPG, PNG, GIF, WebP 형식만 업로드할 수 있습니다.')
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error('파일 크기는 20MB를 초과할 수 없습니다.')
  }

  const supabase = createClient()

  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const ext = file.name.split('.').pop() ?? 'jpg'
  const prefix = folder ? `${folder}/` : ''
  const storagePath = `${prefix}${year}/${month}/${uuidv4()}.${ext}`

  const { error } = await supabase.storage
    .from('wediary-images')
    .upload(storagePath, file, { contentType: file.type, upsert: false })

  if (error) throw new Error(`업로드 실패: ${error.message}`)

  const { data: urlData } = supabase.storage
    .from('wediary-images')
    .getPublicUrl(storagePath)

  return {
    storagePath,
    publicUrl: urlData.publicUrl,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  }
}
