// Windows에서 소문자 드라이브(c:\) 작업 디렉터리를 물려받으면 Vitest가 대소문자만 다른
// 두 경로로 중복 로드되어 모든 테스트 파일이 실패한다. 실제 표기로 바꾼 경로에서 실행한다.
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { join } from 'node:path'

const root = realpathSync.native(process.cwd())
const entry = join(root, 'node_modules', 'vitest', 'vitest.mjs')
const result = spawnSync(process.execPath, [entry, ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
})

if (result.error) console.error('Vitest 실행 실패:', result.error)
process.exit(result.status ?? 1)
