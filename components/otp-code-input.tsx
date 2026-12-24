'use client'

import { useId, type ClipboardEvent, type KeyboardEvent } from 'react'

import { Input } from '@/components/ui/input'
import { OTP_LENGTH } from '@/lib/constants/auth'
import { VERIFY_MESSAGES } from '@/lib/constants/auth-messages'
import {
  applyTypedValue,
  extractDigits,
  fillDigits,
  setDigitAt,
} from '@/lib/otp'

type UpdateFn = (next: string[], focusIndex: number) => void

type OtpCellHandlers = {
  onInput: (typed: string) => void
  onPaste: (text: string) => void
  onBackspace: () => void
}

type OtpCellProps = OtpCellHandlers & {
  index: number
  value: string
  disabled?: boolean
  id: string
}

type OtpCodeInputProps = {
  digits: string[]
  disabled?: boolean
  onChange: (next: string[]) => void
}

const FIRST_CELL_INDEX = 0
const LAST_CELL_INDEX = OTP_LENGTH - 1
const CELL_CLASS_NAME = 'h-12 w-11 px-0 text-center text-lg font-semibold'

function clampIndex(index: number): number {
  return Math.min(Math.max(index, FIRST_CELL_INDEX), LAST_CELL_INDEX)
}

function handlePaste(
  e: ClipboardEvent<HTMLInputElement>,
  onPaste: (text: string) => void,
) {
  e.preventDefault()
  onPaste(e.clipboardData.getData('text'))
}

// 빈 칸에서 지우기를 누르면 앞 칸을 지우고 그쪽으로 이동한다
function handleKeyDown(
  e: KeyboardEvent<HTMLInputElement>,
  value: string,
  onBackspace: () => void,
) {
  if (e.key === 'Backspace' && value === '') {
    e.preventDefault()
    onBackspace()
  }
}

function OtpCell({
  index,
  value,
  disabled,
  id,
  onInput,
  onPaste,
  onBackspace,
}: OtpCellProps) {
  return (
    <Input
      id={id}
      aria-label={VERIFY_MESSAGES.INPUT_LABEL(index + 1, OTP_LENGTH)}
      inputMode="numeric"
      autoComplete={index === FIRST_CELL_INDEX ? 'one-time-code' : 'off'}
      value={value}
      disabled={disabled}
      className={CELL_CLASS_NAME}
      onChange={(e) => onInput(e.target.value)}
      onPaste={(e) => handlePaste(e, onPaste)}
      onKeyDown={(e) => handleKeyDown(e, value, onBackspace)}
    />
  )
}

// 칸 하나의 입력·붙여넣기·지우기 동작을 만든다. 새 값이 생기면 update로 상태와 포커스를 함께 바꾼다.
function createCellHandlers(
  digits: string[],
  index: number,
  update: UpdateFn,
): OtpCellHandlers {
  return {
    onInput: (typed) =>
      update(
        applyTypedValue(digits, index, typed),
        extractDigits(typed) ? index + 1 : index,
      ),
    onPaste: (text) =>
      update(
        fillDigits(digits, index, text),
        index + extractDigits(text).length,
      ),
    onBackspace: () => {
      if (index > FIRST_CELL_INDEX) {
        update(setDigitAt(digits, index - 1, ''), index - 1)
      }
    },
  }
}

// 6칸 숫자 입력. 붙여넣기와 자동 입력을 칸에 나눠 채운다.
export function OtpCodeInput({
  digits,
  disabled,
  onChange,
}: OtpCodeInputProps) {
  const baseId = useId()
  const cellId = (index: number) => `${baseId}-cell-${index}`

  const update: UpdateFn = (next, focusIndex) => {
    onChange(next)
    document.getElementById(cellId(clampIndex(focusIndex)))?.focus()
  }

  return (
    <div className="flex justify-center gap-1">
      {digits.map((value, index) => (
        <OtpCell
          key={index}
          index={index}
          value={value}
          disabled={disabled}
          id={cellId(index)}
          {...createCellHandlers(digits, index, update)}
        />
      ))}
    </div>
  )
}
