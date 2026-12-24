// 인증·초대 화면 문구. 화면 코드에 한국어를 직접 쓰지 않도록 여기에 모은다.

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
