'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { login } from '@/lib/actions/auth'

interface LoginFormProps {
  memberNames: string[]
}

export function LoginForm({ memberNames }: LoginFormProps) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!name) {
      setError('이름을 선택해 주세요.')
      return
    }

    setLoading(true)
    try {
      const result = await login(name, password)
      if (result.success) {
        router.push('/')
        router.refresh()
      } else {
        setError(result.error ?? '로그인에 실패했습니다.')
      }
    } catch {
      setError('오류가 발생했습니다. 다시 시도해 주세요.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* 이름 선택 */}
      <Select value={name} onValueChange={setName} disabled={loading}>
        <SelectTrigger>
          <SelectValue placeholder="이름을 선택하세요" />
        </SelectTrigger>
        <SelectContent>
          {memberNames.map((n) => (
            <SelectItem key={n} value={n}>
              {n}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* 비밀번호 */}
      <div>
        <Input
          type="password"
          placeholder="비밀번호를 입력하세요"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
          autoFocus={!!name}
        />
        {error && <p className="mt-1.5 text-sm text-destructive">{error}</p>}
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? '확인 중...' : '들어가기'}
      </Button>
    </form>
  )
}
