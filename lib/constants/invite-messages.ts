// 초대 미리보기 화면 문구. 화면 코드에 한국어를 직접 쓰지 않도록 여기에 모은다.

export const INVITE_MESSAGES = {
  EVENT_DESCRIPTION: '이벤트에 초대받았어요.',
  GROUP_DESCRIPTION: '모임에 초대받았어요.',
  GROUP_BODY: '모임 정보는 가입한 뒤에 확인할 수 있어요.',
  LOGGED_OUT_GUIDE: '가입하거나 로그인하면 이어서 진행할 수 있어요.',
  LOGIN: '로그인',
  SIGN_UP: '가입하기',
  JOIN: '참여하기',
  GROUP_JOIN: '모임 가입하기',
  GROUP_JOINING: '가입 중...',
  // 링크가 틀렸는지 바뀌었는지 구분해 알려 주지 않는다
  GROUP_JOIN_FAILED:
    '가입하지 못했어요. 링크가 바뀌었을 수 있어요. 주최자에게 새 링크를 요청해 주세요.',
  JOINED_TITLE: '참여 확인이 끝났어요',
  JOINED_BODY: '이벤트 상세에서 참석 여부를 남길 수 있어요.',
  VIEW_EVENT: '이벤트 상세 보기',
  UNAVAILABLE_TITLE: '사용할 수 없는 링크예요',
  UNAVAILABLE_DESCRIPTION:
    '링크가 바뀌었거나 이벤트가 사라졌을 수 있어요. 주최자에게 새 링크를 요청해 주세요.',
  GO_LANDING: '처음 화면으로 가기',
} as const
