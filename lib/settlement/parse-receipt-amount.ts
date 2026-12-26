import { RECEIPT_TOTAL_KEYWORDS } from '@/lib/constants/receipt'
import { SETTLEMENT_TOTAL_MAX_AMOUNT } from '@/lib/constants/limits'

const NUMBER_PATTERN = /\d{1,3}(?:,\d{3})+|\d+/g
// 천 단위 콤마가 있거나 '원'이 붙은 숫자만 금액으로 본다 (전화번호·날짜 제외).
const MONEY_PATTERN = /\d{1,3}(?:,\d{3})+|\d+(?=\s*원)/g
const LINE_BREAK = /\r?\n/

function toAmount(text: string): number | null {
  const value = Number(text.replaceAll(',', ''))
  const isValid =
    Number.isInteger(value) && value > 0 && value <= SETTLEMENT_TOTAL_MAX_AMOUNT
  return isValid ? value : null
}

function amountsIn(line: string, pattern: RegExp): number[] {
  return (line.match(pattern) ?? [])
    .map(toAmount)
    .filter((value): value is number => value !== null)
}

function hasTotalKeyword(line: string): boolean {
  const compact = line.replace(/\s/g, '').toUpperCase()
  return RECEIPT_TOTAL_KEYWORDS.some((keyword) => compact.includes(keyword))
}

// 총액 줄의 금액. 같은 줄에 없으면 다음 줄에서 찾고, 줄에서는 맨 오른쪽 값을 쓴다.
function amountFromKeywordLines(lines: string[]): number[] {
  const picked: number[] = []
  lines.forEach((line, index) => {
    if (!hasTotalKeyword(line)) return
    const own = amountsIn(line, NUMBER_PATTERN)
    const found =
      own.length > 0 ? own : amountsIn(lines[index + 1] ?? '', NUMBER_PATTERN)
    if (found.length > 0) picked.push(found[found.length - 1])
  })
  return picked
}

// OCR 텍스트에서 결제 총액을 추정한다. 찾지 못하면 null (사용자가 직접 입력).
export function parseReceiptAmount(text: string): number | null {
  const lines = text.split(LINE_BREAK)
  const keywordAmounts = amountFromKeywordLines(lines)
  if (keywordAmounts.length > 0) return Math.max(...keywordAmounts)
  const moneyAmounts = amountsIn(text, MONEY_PATTERN)
  return moneyAmounts.length > 0 ? Math.max(...moneyAmounts) : null
}
