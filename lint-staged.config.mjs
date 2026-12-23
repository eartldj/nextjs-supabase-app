// 스테이지된 파일에만 검사·포맷을 적용한다
// 타입 체크는 함수형으로 써서 lint-staged가 파일 경로를 뒤에 붙이지 않게 한다
const TYPECHECK_COMMAND = 'npm run typecheck'

const lintStagedConfig = {
  '*.{ts,tsx}': ['eslint --fix', 'prettier --write', () => TYPECHECK_COMMAND],
  '*.{js,jsx,mjs,cjs}': ['eslint --fix', 'prettier --write'],
  '*.{json,css,yml,yaml}': ['prettier --write'],
}

export default lintStagedConfig
