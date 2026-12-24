// 확인 코드 입력 칸의 값을 다루는 순수 함수. 화면 컴포넌트에서 분리해 두었다.
import { OTP_LENGTH } from '@/lib/constants/auth'

const EMPTY_DIGIT = ''
const NON_DIGIT_PATTERN = /\D/g

export function createEmptyDigits(): string[] {
  return Array.from({ length: OTP_LENGTH }, () => EMPTY_DIGIT)
}

// 숫자만 남긴다. 공백이나 하이픈이 섞인 붙여넣기도 받아들인다.
export function extractDigits(text: string): string {
  return text.replace(NON_DIGIT_PATTERN, '')
}

export function setDigitAt(
  digits: string[],
  index: number,
  digit: string,
): string[] {
  const next = [...digits]
  next[index] = digit
  return next
}

// startIndex 칸부터 숫자를 채우고, 넘치는 숫자는 버린다.
export function fillDigits(
  digits: string[],
  startIndex: number,
  text: string,
): string[] {
  const incoming = extractDigits(text)
  const next = [...digits]
  for (let offset = 0; offset < incoming.length; offset++) {
    const index = startIndex + offset
    if (index >= OTP_LENGTH) break
    next[index] = incoming.charAt(offset)
  }
  return next
}

// 칸에 직접 입력된 값을 반영한다. 이미 숫자가 있던 칸에 한 글자가 더해지면 새 숫자만 남긴다.
export function applyTypedValue(
  digits: string[],
  index: number,
  typed: string,
): string[] {
  const value = extractDigits(typed)
  if (value === EMPTY_DIGIT) return setDigitAt(digits, index, EMPTY_DIGIT)
  const previous = digits[index] ?? EMPTY_DIGIT
  const incoming =
    previous !== EMPTY_DIGIT && value.length > 1
      ? value.replace(previous, EMPTY_DIGIT)
      : value
  return fillDigits(digits, index, incoming)
}

export function isOtpComplete(digits: string[]): boolean {
  return digits.length === OTP_LENGTH && digits.every((d) => d !== EMPTY_DIGIT)
}
