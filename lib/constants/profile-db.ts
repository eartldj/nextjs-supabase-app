// profiles 테이블 접근에 쓰는 이름과 로그 문구
export const PROFILE_TABLE = 'profiles'
export const PROFILE_COLUMNS = 'full_name, email, avatar_url, created_at'

export const PROFILE_LOG_MESSAGES = {
  FETCH: '[profile] 내 프로필 조회 실패',
  UPDATE_NAME: '[profile] 표시 이름 저장 실패',
} as const
