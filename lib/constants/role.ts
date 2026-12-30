// 사용자 역할. DB에는 역할 컬럼이 없고 admins 행 유무로 정한다 (docs/DATABASE.md 10.2절).
export const USER_ROLE = {
  USER: 'user',
  ADMIN: 'admin',
} as const

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]
