import {
  EXIT_BLOCK,
  EXIT_HOOK_ERROR,
  EXIT_OK,
  logError,
  readStdinJson,
  runGit,
  runProjectBin,
  trimOutput,
} from './lib.mjs'

// Stop 훅: TypeScript 파일이 바뀐 경우에만 타입 체크를 실행한다
const NEXT_BIN = 'node_modules/next/dist/bin/next'
const TSC_BIN = 'node_modules/typescript/bin/tsc'
const TYPESCRIPT_FILE = /\.(ts|tsx)$/
const GIT_STATUS_ARGS = ['status', '--porcelain', '--untracked-files=all']
const PORCELAIN_PATH_OFFSET = 3
const MESSAGES = {
  blocked: '타입 체크 오류가 있습니다. 아래 내용을 확인해 수정해 주세요.',
}

function getChangedTypeScriptFiles() {
  const result = runGit(GIT_STATUS_ARGS)
  if (result.status !== 0) {
    throw new Error(`git status 실패: ${result.stderr}`)
  }
  return result.stdout
    .split('\n')
    .filter((line) => line.length > PORCELAIN_PATH_OFFSET)
    .map((line) => line.slice(PORCELAIN_PATH_OFFSET))
    .filter((file) => TYPESCRIPT_FILE.test(file))
}

// next typegen으로 .next/types를 갱신해야 라우트 타입 오류를 함께 잡을 수 있다
function runTypecheck() {
  const typegen = runProjectBin(NEXT_BIN, ['typegen'])
  if (typegen.status !== 0) return typegen
  return runProjectBin(TSC_BIN, ['--noEmit'])
}

function main() {
  const input = readStdinJson()
  // 이미 이 훅 때문에 이어서 응답 중이면 다시 막지 않아 무한 루프를 방지한다
  if (input.stop_hook_active === true) return EXIT_OK
  if (getChangedTypeScriptFiles().length === 0) return EXIT_OK

  const result = runTypecheck()
  if (result.status === 0) return EXIT_OK
  process.stderr.write(
    `${MESSAGES.blocked}\n${trimOutput(`${result.stdout}${result.stderr}`)}\n`,
  )
  return EXIT_BLOCK
}

try {
  process.exitCode = main()
} catch (error) {
  logError(`typecheck-on-stop 실행 실패: ${error.message}`)
  process.exitCode = EXIT_HOOK_ERROR
}
