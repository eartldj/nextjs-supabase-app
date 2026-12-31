import { describe, expect, it } from 'vitest'
import { KAKAO_MESSAGES } from '@/lib/constants/kakao-messages'
import {
  buildNoticeMessage,
  buildUnansweredMessage,
  buildUnpaidMessage,
} from '@/lib/messages/kakao-text'

const EVENT_URL = 'https://app.example/events/1'
const LINK_LINE = `${KAKAO_MESSAGES.LINK_LABEL} ${EVENT_URL}`

const NOTICE = {
  eventTitle: '송년 모임',
  startsAtText: '12월 31일 오후 7시',
  location: '강남역',
  content: '늦지 마세요',
  eventUrl: EVENT_URL,
}

describe('카톡 문구', () => {
  it('미응답 안내는 제목, 이름, 링크 순서다', () => {
    const message = buildUnansweredMessage('송년 모임', EVENT_URL, ['가', '나'])
    expect(message.split('\n')).toEqual([
      `${KAKAO_MESSAGES.UNANSWERED_HEADER} 송년 모임`,
      `${KAKAO_MESSAGES.UNANSWERED_NAMES} 가, 나`,
      LINK_LINE,
    ])
  })

  it('미송금 안내는 사람마다 한 줄이다', () => {
    const message = buildUnpaidMessage('송년 모임', EVENT_URL, [
      { name: '가', amountText: '5,000원' },
      { name: '나', amountText: '3,000원' },
    ])
    expect(message.split('\n')).toEqual([
      `${KAKAO_MESSAGES.UNPAID_HEADER} 송년 모임`,
      `${KAKAO_MESSAGES.UNPAID_ITEM_PREFIX} 가 5,000원`,
      `${KAKAO_MESSAGES.UNPAID_ITEM_PREFIX} 나 3,000원`,
      LINK_LINE,
    ])
  })

  it('공지 문구는 일시, 장소, 내용, 링크를 담는다', () => {
    expect(buildNoticeMessage(NOTICE).split('\n')).toEqual([
      `${KAKAO_MESSAGES.NOTICE_HEADER} 송년 모임`,
      `${KAKAO_MESSAGES.NOTICE_WHEN} 12월 31일 오후 7시`,
      `${KAKAO_MESSAGES.NOTICE_WHERE} 강남역`,
      '늦지 마세요',
      LINK_LINE,
    ])
  })

  it('장소가 없으면 대체 문구를 쓴다', () => {
    const message = buildNoticeMessage({ ...NOTICE, location: null })
    expect(message).toContain(
      `${KAKAO_MESSAGES.NOTICE_WHERE} ${KAKAO_MESSAGES.NOTICE_NO_LOCATION}`,
    )
  })
})
