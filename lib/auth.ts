import { cookies } from 'next/headers'
import { jwtVerify } from 'jose'

// FAMILY_MEMBERS 환경 변수 파싱 → { 이름: 비번 } 맵
export function parseFamilyMembers(): Record<string, string> {
  const raw = process.env.FAMILY_MEMBERS ?? ''
  const members: Record<string, string> = {}
  for (const entry of raw.split(',')) {
    const idx = entry.indexOf(':')
    if (idx < 1) continue
    const name = entry.slice(0, idx).trim()
    const pw = entry.slice(idx + 1).trim()
    if (name && pw) members[name] = pw
  }
  return members
}

// 멤버 이름 목록만 반환 (비번 제외 — 로그인 UI용)
export function getFamilyMemberNames(): string[] {
  return Object.keys(parseFamilyMembers())
}

// 현재 로그인한 사용자 이름을 JWT에서 추출
export async function getCurrentUser(): Promise<string | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('auth-token')?.value
    if (!token) return null

    const secret = new TextEncoder().encode(process.env.AUTH_SECRET!)
    const { payload } = await jwtVerify(token, secret)
    return (payload.name as string) ?? null
  } catch {
    return null
  }
}
