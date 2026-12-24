import type { LucideIcon } from 'lucide-react'
import { Car, ClipboardCheck, Wallet } from 'lucide-react'

export type LandingFeature = {
  Icon: LucideIcon
  title: string
  description: string
}

// 시작 화면의 기능 소개 카드. PRD의 핵심 기능(공지·참석, 카풀, 정산)을 그대로 따른다.
export const LANDING_FEATURES: readonly LandingFeature[] = [
  {
    Icon: ClipboardCheck,
    title: '공지와 참석 확인',
    description: '공지를 올리고 참석·미정·불참 응답을 한눈에 확인해요',
  },
  {
    Icon: Car,
    title: '선착순 카풀',
    description: '차량을 등록하면 탑승 신청을 받고 좌석을 자동으로 정리해요',
  },
  {
    Icon: Wallet,
    title: '간편한 정산',
    description: '참석자 기준으로 나눠 정산하고 송금 상태까지 관리해요',
  },
]
