'use client'

import { HOME_PATH } from '@/lib/constants/routes'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const FALLBACK_ERROR_MESSAGE = 'An error occurred'

// 새 비밀번호를 저장하고 성공하면 내 홈으로 보낸다. 실패 문구는 화면에 그대로 보여 준다.
function useUpdatePassword(password: string) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      router.push(HOME_PATH)
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : FALLBACK_ERROR_MESSAGE)
    } finally {
      setIsLoading(false)
    }
  }

  return { error, isLoading, submit }
}

function PasswordField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="password">New password</Label>
      <Input
        id="password"
        type="password"
        placeholder="New password"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

function UpdatePasswordFields({
  password,
  onPasswordChange,
  error,
  isLoading,
}: {
  password: string
  onPasswordChange: (value: string) => void
  error: string | null
  isLoading: boolean
}) {
  return (
    <div className="flex flex-col gap-6">
      <PasswordField value={password} onChange={onPasswordChange} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Save new password'}
      </Button>
    </div>
  )
}

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<'div'>) {
  const [password, setPassword] = useState('')
  const { error, isLoading, submit } = useUpdatePassword(password)

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Reset Your Password</CardTitle>
          <CardDescription>
            Please enter your new password below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit}>
            <UpdatePasswordFields
              password={password}
              onPasswordChange={setPassword}
              error={error}
              isLoading={isLoading}
            />
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
