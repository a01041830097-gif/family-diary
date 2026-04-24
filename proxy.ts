import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

// 인증이 필요 없는 경로
const PUBLIC_PATHS = ['/login']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 공개 경로는 그냥 통과
  if (PUBLIC_PATHS.some((path) => pathname.startsWith(path))) {
    return NextResponse.next()
  }

  // 정적 파일 및 Next.js 내부 경로 통과
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // auth-token 쿠키 확인
  const token = request.cookies.get('auth-token')?.value

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET!)
    await jwtVerify(token, secret)
    return NextResponse.next()
  } catch {
    // 토큰 검증 실패 → 로그인으로 리다이렉트
    const response = NextResponse.redirect(new URL('/login', request.url))
    response.cookies.delete('auth-token')
    return response
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
