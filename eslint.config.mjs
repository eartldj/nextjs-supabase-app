import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

// shadcn/ui 생성 코드는 수정 대상이 아니므로 크기·매직 넘버 규칙에서 제외
const SHADCN_UI_FILES = ['components/ui/**']
const SOURCE_FILES = ['**/*.{js,jsx,mjs,cjs,ts,tsx}']
const TYPED_FILES = ['**/*.{ts,tsx}']
const TEST_FILES = ['**/*.test.ts']
const MAX_FUNCTION_LINES = 30

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    '.playwright-mcp/**',
    '.husky/_/**',
  ]),
  {
    rules: {
      'no-empty': 'error',
      eqeqeq: 'error',
      'no-eval': 'error',
      'no-new-func': 'error',
      'react/no-danger': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: SOURCE_FILES,
    ignores: SHADCN_UI_FILES,
    rules: {
      'max-lines-per-function': [
        'warn',
        {
          max: MAX_FUNCTION_LINES,
          skipBlankLines: true,
          skipComments: true,
        },
      ],
    },
  },
  {
    files: TYPED_FILES,
    ignores: SHADCN_UI_FILES,
    rules: {
      '@typescript-eslint/no-magic-numbers': ['warn', { ignore: [-1, 0, 1] }],
    },
  },
  {
    // 타입 정보가 필요한 규칙. tsconfig에 포함되지 않는 .mjs 파일에는 적용하지 않음
    files: TYPED_FILES,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // 비동기 호출에서 await 누락을 막는다
      '@typescript-eslint/no-floating-promises': 'error',
      // onSubmit={asyncHandler} 같은 JSX 속성은 의도된 패턴이므로 예외 처리
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/no-implied-eval': 'error',
    },
  },
  {
    // 테스트는 경계값을 숫자 그대로 적어야 읽히고, describe 콜백은 길어지는 것이 정상이다
    files: TEST_FILES,
    rules: {
      'max-lines-per-function': 'off',
      '@typescript-eslint/no-magic-numbers': 'off',
    },
  },
  // Prettier와 충돌하는 스타일 규칙을 끈다. 반드시 마지막에 둔다
  prettier,
])

export default eslintConfig
