// 초대 미리보기 화면 문구. 화면 코드에 한국어를 직접 쓰지 않도록 여기에 모은다.

export const INVITE_MESSAGES = {
  TITLE: { event: '이벤트 초대', group: '모임 초대' },
  INVITED: '초대받았어요',
  invitedBy: (hostName: string) => `${hostName}님이 초대했습니다`,
  memberCount: (count: number) => `멤버 ${count}명`,
  HOST: '호스트',
  JOIN: '참여하기',
  JOINING: '참여 중...',
  // 링크가 틀렸는지 바뀌었는지 구분해 알려 주지 않는다
  GROUP_JOIN_FAILED:
    '가입하지 못했어요. 링크가 바뀌었을 수 있어요. 주최자에게 새 링크를 요청해 주세요.',
  EVENT_JOIN_FAILED:
    '참여하지 못했어요. 링크가 바뀌었을 수 있어요. 주최자에게 새 링크를 요청해 주세요.',
  UNAVAILABLE_TITLE: '사용할 수 없는 링크예요',
  UNAVAILABLE_DESCRIPTION:
    '링크가 바뀌었거나 이벤트가 사라졌을 수 있어요. 주최자에게 새 링크를 요청해 주세요.',
  GO_LANDING: '처음 화면으로 가기',
} as const

// 주최자의 공유·재발급 UI 문구. 모임과 이벤트가 함께 쓴다
export const INVITE_SHARE_MESSAGES = {
  SHARE: '공유',
  SHARE_DESCRIPTION_SUFFIX: '에 친구를 초대하세요!',
  CLOSE: '닫기',
  CODE_TITLE: '초대 코드',
  CODE_DESCRIPTION: '이 코드로 다른 사람을 초대할 수 있어요',
  LINK_TITLE: '초대 링크',
  COPY: '링크 복사',
  REISSUE: '코드 재발급',
  REISSUE_TITLE: '초대 코드를 재발급할까요?',
  REISSUE_CONFIRM: '재발급',
  REISSUE_DONE: '새 초대 코드를 만들었어요. 이전 코드는 더 이상 쓸 수 없어요.',
  REISSUE_FAILED: '코드를 재발급하지 못했어요. 잠시 후 다시 시도해 주세요.',
  REISSUING: '재발급 중...',
} as const
