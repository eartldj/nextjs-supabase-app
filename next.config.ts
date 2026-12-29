import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // 개발 서버가 Server Action 인자를 그대로 출력하면 정산 계좌번호가 로그에 남는다
  logging: { serverFunctions: false },
}

export default nextConfig
