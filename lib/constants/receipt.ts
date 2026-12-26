// 영수증 첨부와 금액 인식에 쓰는 값을 한곳에 모은다.

export const RECEIPT_MAX_FILES = 5
// 장당 최대 10MB
export const RECEIPT_MAX_FILE_BYTES = 10485760
export const RECEIPT_ACCEPTED_TYPES: readonly string[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
]

// tesseract.js 언어 코드. 한글 영수증에 숫자·영문이 섞이므로 함께 쓴다.
export const RECEIPT_OCR_LANGS: readonly string[] = ['kor', 'eng']

// 총액 줄을 찾는 키워드. 공백은 지우고 비교하므로 '합 계'도 잡힌다.
export const RECEIPT_TOTAL_KEYWORDS: readonly string[] = [
  '합계',
  '총액',
  '결제금액',
  '승인금액',
  '받을금액',
  '청구금액',
  '총결제',
  'TOTAL',
]
