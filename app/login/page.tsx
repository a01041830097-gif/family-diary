import { getFamilyMemberNames } from '@/lib/auth'
import { LoginForm } from './LoginForm'

export const metadata = { title: '꼬명이네 가족 — 로그인' }

export default function LoginPage() {
  // 서버에서 멤버 이름 목록 가져오기 (비번은 절대 노출하지 않음)
  const memberNames = getFamilyMemberNames()

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        {/* 제목 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">꼬명이네 가족</h1>
          <p className="mt-2 text-sm text-muted-foreground">우리 가족만의 소중한 기록</p>
        </div>

        {/* 로그인 폼 */}
        <LoginForm memberNames={memberNames} />
      </div>
    </div>
  )
}
