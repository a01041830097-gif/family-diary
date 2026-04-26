'use server'

import { createServiceClient } from '@/lib/supabase/server'

// 이미지 삭제 (Server Action — service role 필요)
export async function deleteImage(storagePath: string): Promise<void> {
  const supabase = await createServiceClient()
  await supabase.storage.from('wediary-images').remove([storagePath])
}
