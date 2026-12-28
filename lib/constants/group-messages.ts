// 모임 화면 문구. 화면 코드에 한국어를 직접 쓰지 않도록 여기에 모은다.
export const GROUP_MESSAGES = {
  NEW_NAME_LABEL: '모임 이름',
  NEW_NAME_PLACEHOLDER: '예: 주말 러닝 모임',
  NEW_DESCRIPTION_LABEL: '소개',
  NEW_DESCRIPTION_PLACEHOLDER: '모임을 간단히 소개해 주세요 (선택)',
  NEW_NAME_EMPTY: '모임 이름을 입력해 주세요.',
  NEW_NAME_TOO_LONG: '모임 이름은 50자 이하로 입력해 주세요.',
  NEW_DESCRIPTION_TOO_LONG: '소개는 500자 이하로 입력해 주세요.',
  NEW_SUBMIT: '모임 만들기',
  NEW_SUBMITTING: '만드는 중...',
  NEW_SAVE_FAILED: '모임을 만들지 못했어요. 잠시 후 다시 시도해 주세요.',
  LOGIN_REQUIRED: '로그인이 필요해요. 다시 로그인해 주세요.',
  DESCRIPTION_EMPTY: '아직 소개가 없어요.',
  MEMBERS_TITLE: '멤버',
  OWNER_BADGE: '주최자',
  EVENTS_UPCOMING_TITLE: '예정된 이벤트',
  EVENTS_PAST_TITLE: '지난 이벤트',
  EVENTS_EMPTY: '이벤트가 없어요.',
  CREATE_EVENT: '이벤트 만들기',
  INVITE_TITLE: '초대 링크',
  INVITE_DESCRIPTION: '이 링크로 모임에 가입할 수 있어요.',
  INVITE_COPY: '링크 복사',
  INVITE_REISSUE: '링크 재발급',
  INVITE_REISSUE_TITLE: '초대 링크를 재발급할까요?',
  INVITE_REISSUE_DESCRIPTION:
    '재발급하면 지금 링크는 바로 사용할 수 없게 돼요. 기존 멤버는 그대로 유지돼요.',
  INVITE_REISSUE_CONFIRM: '재발급',
  INVITE_REISSUE_DONE:
    '새 초대 링크를 만들었어요. 이전 링크는 더 이상 쓸 수 없어요.',
  INVITE_REISSUE_FAILED:
    '링크를 재발급하지 못했어요. 잠시 후 다시 시도해 주세요.',
  INVITE_REISSUING: '재발급 중...',
} as const
