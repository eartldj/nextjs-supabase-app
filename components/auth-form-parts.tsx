import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// 로그인·가입·비밀번호 찾기 화면이 함께 쓰는 입력 칸, 오류 문구, 제출 버튼.

type AuthFieldProps = {
  id: string
  label: string
  type: 'email' | 'password'
  value: string
  autoComplete: string
  onChange: (value: string) => void
  placeholder?: string
  labelAside?: ReactNode
}

export function AuthField({
  id,
  label,
  type,
  value,
  autoComplete,
  onChange,
  placeholder,
  labelAside,
}: AuthFieldProps) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      <Input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

// 오류 문구는 스크린 리더가 바로 읽도록 role="alert"로 둔다.
export function AuthFormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="text-sm text-red-500">
      {message}
    </p>
  )
}

type AuthSubmitButtonProps = {
  isLoading: boolean
  label: string
  loadingLabel: string
}

export function AuthSubmitButton({
  isLoading,
  label,
  loadingLabel,
}: AuthSubmitButtonProps) {
  return (
    <Button type="submit" className="w-full" disabled={isLoading}>
      {isLoading ? loadingLabel : label}
    </Button>
  )
}
