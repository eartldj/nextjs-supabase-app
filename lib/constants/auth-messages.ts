// 인증·초대 화면 문구. 화면 코드에 한국어를 직접 쓰지 않도록 여기에 모은다.
import { EVENT_CAPACITY_MAX } from '@/lib/constants/limits'

export const LANDING_MESSAGES = {
  TAGLINE:
    '초대 링크 하나로 모임의 공지, 참석, 카풀, 정산을 한곳에서 해결하세요.',
  SIGN_UP: '가입하고 시작하기',
  LOGIN: '로그인',
  // 정원 상한(limits.ts)과 같은 값을 쓴다
  FOOTER: `최대 ${EVENT_CAPACITY_MAX}명 규모의 모임과 이벤트에 맞춘 모바일 우선 서비스`,
} as const

export const LOGIN_MESSAGES = {
  TITLE: '로그인',
  DESCRIPTION: '가입한 이메일과 비밀번호를 입력해 주세요.',
  EMAIL_LABEL: '이메일',
  PASSWORD_LABEL: '비밀번호',
  FORGOT_PASSWORD: '비밀번호를 잊으셨나요?',
  SUBMIT: '로그인',
  SUBMITTING: '로그인하는 중입니다',
  FAILED: '이메일 또는 비밀번호를 확인해 주세요.',
  // 미확인 계정에만 보이는 안내. 비밀번호가 맞아야 도달하므로 가입 여부 노출은 없다.
  EMAIL_NOT_CONFIRMED:
    '메일 확인이 필요해요. 가입 때 받은 메일의 링크를 눌러 주세요.',
  SIGN_UP_PROMPT: '아직 계정이 없으신가요?',
  SIGN_UP_LINK: '가입하기',
  // 초대 링크에서 온 경우의 안내. 로그인하면 자동 가입되므로 미리 알린다.
  INVITE_JOIN_NOTICE: '로그인하면 초대받은 모임에 바로 참여해요.',
  INVITE_EVENT_NOTICE: '로그인하면 초대받은 이벤트에 바로 참여해요.',
  INVITE_OWNER_NOTICE:
    '지금은 이 모임의 주최자 계정이에요. 참여할 계정으로 로그인해 주세요.',
  SUSPENDED_NOTICE: '이용이 정지된 계정이에요. 관리자에게 문의해 주세요.',
} as const

export const SIGN_UP_MESSAGES = {
  TITLE: '가입',
  DESCRIPTION: '이메일과 비밀번호로 계정을 만들어요.',
  DISPLAY_NAME_LABEL: '표시 이름',
  EMAIL_LABEL: '이메일',
  PASSWORD_LABEL: '비밀번호',
  REPEAT_PASSWORD_LABEL: '비밀번호 확인',
  SUBMIT: '가입하기',
  SUBMITTING: '가입하는 중입니다',
  PASSWORD_MISMATCH: '비밀번호가 서로 달라요.',
  FAILED: '가입할 수 없어요. 잠시 후 다시 시도해 주세요.',
  LOGIN_PROMPT: '이미 계정이 있으신가요?',
  LOGIN_LINK: '로그인',
} as const

// 가입 후 안내. 메일 링크를 눌러 확인한다. 이미 가입한 이메일이어도 같은 안내를 보여 준다.
export const SIGN_UP_SENT_MESSAGES = {
  TITLE: '메일을 확인해 주세요',
  DESCRIPTION: '가입한 이메일로 확인 메일을 보냈어요.',
  BODY: '메일의 링크를 누르면 가입이 완료돼요. 메일이 보이지 않으면 스팸함도 확인해 주세요.',
  LOGIN_LINK: '로그인 화면으로 가기',
} as const

export const AUTH_ERROR_MESSAGES = {
  TITLE: '확인할 수 없는 링크예요',
  DESCRIPTION: '링크가 만료되었거나 이미 사용되었을 수 있어요.',
  LOGIN_LINK: '로그인 화면으로 가기',
} as const

export const FORGOT_PASSWORD_MESSAGES = {
  TITLE: '비밀번호 찾기',
  DESCRIPTION: '가입한 이메일을 입력하면 재설정 메일을 보내 드려요.',
  EMAIL_LABEL: '이메일',
  SUBMIT: '재설정 메일 보내기',
  SUBMITTING: '보내는 중입니다',
  FAILED: '메일을 보낼 수 없어요. 잠시 후 다시 시도해 주세요.',
  SENT_TITLE: '메일을 확인해 주세요',
  SENT_DESCRIPTION: '가입한 이메일이라면 비밀번호 재설정 메일이 도착합니다.',
  LOGIN_PROMPT: '로그인 화면으로 돌아갈까요?',
  LOGIN_LINK: '로그인',
} as const

// 이메일 입력 칸 안내 문구 (입력 예시)
export const EMAIL_PLACEHOLDER = 'name@example.com'

// 실패 원인은 콘솔에만 남기고 화면에는 고정 문구만 보여 준다. 가입 여부가 드러나지 않도록 한다.
export const AUTH_LOG_MESSAGES = {
  STATUS_CHECK_FAILED: '계정 상태 조회에 실패했습니다',
  SUSPENDED_SIGN_OUT_FAILED: '정지 계정 로그아웃에 실패했습니다',
  LOGIN_FAILED: '로그인 요청이 실패했습니다',
  AFTER_LOGIN_FAILED: '로그인 후 모임 가입 처리에 실패했습니다',
  SIGN_UP_FAILED: '가입 요청이 실패했습니다',
  FORGOT_PASSWORD_FAILED: '비밀번호 재설정 메일 요청이 실패했습니다',
} as const

export const VERIFY_MESSAGES = {
  TITLE: '가입 코드 입력',
  DESCRIPTION: '이메일로 받은 6자리 코드를 입력해 주세요.',
  SUBMIT: '확인',
  SUBMITTING: '확인하는 중입니다',
  RESEND: '코드 다시 받기',
  RESEND_WAIT: (seconds: number) => `${seconds}초 후 다시 받을 수 있어요`,
  RESEND_DONE: '새 코드를 보냈어요.',
  INCOMPLETE: '코드 6자리를 모두 입력해 주세요.',
  INPUT_LABEL: (index: number, total: number) =>
    `확인 코드 ${index} / ${total}`,
  BACK_TO_LOGIN: '로그인 화면으로 돌아가기',
} as const
