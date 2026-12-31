import type { NextConfig } from 'next'

// 다른 사이트의 iframe 삽입, 형식 추측, 초대 코드가 담긴 주소의 외부 전달을 막는다
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
]

const nextConfig: NextConfig = {
  headers: async () => [{ source: '/(.*)', headers: SECURITY_HEADERS }],
  cacheComponents: true,
  partialPrefetching: true,
  // 개발 서버가 Server Action 인자를 그대로 출력하면 정산 계좌번호가 로그에 남는다
  logging: { serverFunctions: false },
}

export default nextConfig
