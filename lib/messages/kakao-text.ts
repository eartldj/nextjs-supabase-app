// 카톡에 붙여 넣을 문구를 만든다. 입력은 화면 데이터이며, 계좌 정보는 받지 않는다.
import { KAKAO_MESSAGES } from '@/lib/constants/kakao-messages'

export function buildUnansweredMessage(
  eventTitle: string,
  eventUrl: string,
  names: readonly string[],
): string {
  return [
    `${KAKAO_MESSAGES.UNANSWERED_HEADER} ${eventTitle}`,
    `${KAKAO_MESSAGES.UNANSWERED_NAMES} ${names.join(', ')}`,
    `${KAKAO_MESSAGES.LINK_LABEL} ${eventUrl}`,
  ].join('\n')
}

export type UnpaidLine = { name: string; amountText: string }

export function buildUnpaidMessage(
  eventTitle: string,
  eventUrl: string,
  lines: readonly UnpaidLine[],
): string {
  return [
    `${KAKAO_MESSAGES.UNPAID_HEADER} ${eventTitle}`,
    ...lines.map(
      (line) =>
        `${KAKAO_MESSAGES.UNPAID_ITEM_PREFIX} ${line.name} ${line.amountText}`,
    ),
    `${KAKAO_MESSAGES.LINK_LABEL} ${eventUrl}`,
  ].join('\n')
}

export type NoticeMessageInput = {
  eventTitle: string
  startsAtText: string
  location: string | null
  content: string
  eventUrl: string
}

export function buildNoticeMessage(input: NoticeMessageInput): string {
  return [
    `${KAKAO_MESSAGES.NOTICE_HEADER} ${input.eventTitle}`,
    `${KAKAO_MESSAGES.NOTICE_WHEN} ${input.startsAtText}`,
    `${KAKAO_MESSAGES.NOTICE_WHERE} ${input.location ?? KAKAO_MESSAGES.NOTICE_NO_LOCATION}`,
    input.content,
    `${KAKAO_MESSAGES.LINK_LABEL} ${input.eventUrl}`,
  ].join('\n')
}
