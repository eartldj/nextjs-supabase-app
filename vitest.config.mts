import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // tsconfig의 '@/*' 별칭을 그대로 쓴다
    tsconfigPaths: true,
  },
  test: {
    // 지금은 순수 함수만 검사하므로 DOM 환경은 두지 않는다
    environment: 'node',
    include: ['lib/**/*.test.ts'],
  },
})
