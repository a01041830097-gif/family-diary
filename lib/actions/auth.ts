'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { SignJWT } from 'jose'
import { parseFamilyMembers } from '@/lib/auth'

// 이름 + 비밀번호로 로그인
export async function login(
  name: string,
  password: string,
): Promise<{ success: boolean; error?: string }> {
  const members = parseFamilyMembers()

  if (!name || !(name in members)) {
    return { success: false, error: '이름을 선택해 주세요.' }
  }

  if (members[name] !== password) {
    return { success: false, error: '비밀번호가 올바르지 않습니다.' }
  }

  // JWT 토큰 생성 (name 포함)
  const secret = new TextEncoder().encode(process.env.AUTH_SECRET!)
  const token = await new SignJWT({ authenticated: true, name })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret)

  // HTTP-only 쿠키 설정
  const cookieStore = await cookies()
  cookieStore.set('auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 30, // 30일
    path: '/',
  })

  return { success: true }
}

// 로그아웃
export async function logout(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('auth-token')
  redirect('/login')
}
