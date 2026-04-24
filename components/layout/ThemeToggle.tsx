'use client'

import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const isDark = theme === 'dark'

  return (
    <Button
      variant="ghost"
      className="w-full justify-start gap-2 text-sm"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? (
        <>
          <Sun className="size-4" />
          라이트 모드
        </>
      ) : (
        <>
          <Moon className="size-4" />
          다크 모드
        </>
      )}
    </Button>
  )
}
