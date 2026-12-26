import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import {
  RECEIPT_ACCEPTED_TYPES,
  RECEIPT_MAX_FILE_BYTES,
  RECEIPT_MAX_FILES,
} from '@/lib/constants/receipt'

// 첨부 파일 검사. 문제가 있으면 안내 문구를, 괜찮으면 null을 돌려준다.
// 브라우저 쪽 검사는 편의용이다 (저장 단계에서는 서버에서 다시 검사해야 함).
export function validateReceiptFile(
  file: File,
  currentCount: number,
): string | null {
  if (currentCount >= RECEIPT_MAX_FILES) return EVENT_MESSAGES.RECEIPT_TOO_MANY
  if (!RECEIPT_ACCEPTED_TYPES.includes(file.type))
    return EVENT_MESSAGES.RECEIPT_BAD_TYPE
  if (file.size > RECEIPT_MAX_FILE_BYTES)
    return EVENT_MESSAGES.RECEIPT_TOO_LARGE
  return null
}

export type PickedReceiptFiles = {
  accepted: File[]
  // 거절된 파일이 있으면 마지막 사유
  notice: string | null
}

// 여러 파일 중 올릴 수 있는 것만 고른다. 장수 제한은 이미 올린 장수까지 합쳐 센다.
export function pickReceiptFiles(
  files: readonly File[],
  currentCount: number,
): PickedReceiptFiles {
  const accepted: File[] = []
  let notice: string | null = null
  for (const file of files) {
    const problem = validateReceiptFile(file, currentCount + accepted.length)
    if (problem) notice = problem
    else accepted.push(file)
  }
  return { accepted, notice }
}
