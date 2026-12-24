// 사용자 역할. DB의 역할 컬럼과 같은 값을 쓴다 (Task 004A 추천안: 사용자 역할 컬럼).
export const USER_ROLE = {
  USER: 'user',
  ADMIN: 'admin',
} as const

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]
