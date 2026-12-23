import path from 'node:path'
import {
  EXIT_BLOCK,
  EXIT_HOOK_ERROR,
  EXIT_OK,
  PROJECT_DIR,
  isInsideProject,
  logError,
  readStdinJson,
  runProjectBin,
  trimOutput,
} from './lib.mjs'

// PostToolUse(Edit|Write) 훅: 편집된 파일 하나에 포맷과 자동 수정 린트를 적용한다
const PRETTIER_BIN = 'node_modules/prettier/bin/prettier.cjs'
const ESLINT_BIN = 'node_modules/eslint/bin/eslint.js'
const FORMAT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
])
const LINT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'])
const MESSAGES = {
  blocked:
    '편집한 파일에 포맷 또는 린트 오류가 남아 있습니다. 아래 내용을 확인해 수정해 주세요.',
}

function getTargetFile(input) {
  const filePath = input?.tool_input?.file_path
  return typeof filePath === 'string'
    ? path.resolve(PROJECT_DIR, filePath)
    : null
}

function shouldHandle(file) {
  return (
    file !== null &&
    isInsideProject(file) &&
    FORMAT_EXTENSIONS.has(path.extname(file))
  )
}

function runChecks(file) {
  const results = [runProjectBin(PRETTIER_BIN, ['--write', file])]
  if (LINT_EXTENSIONS.has(path.extname(file))) {
    results.push(runProjectBin(ESLINT_BIN, ['--fix', file]))
  }
  return results.filter((result) => result.status !== 0)
}

function reportFailures(failures) {
  if (failures.length === 0) return EXIT_OK
  const details = failures
    .map((result) => trimOutput(`${result.stdout}${result.stderr}`))
    .join('\n')
  process.stderr.write(`${MESSAGES.blocked}\n${details}\n`)
  return EXIT_BLOCK
}

function main() {
  const file = getTargetFile(readStdinJson())
  if (!shouldHandle(file)) return EXIT_OK
  return reportFailures(runChecks(file))
}

try {
  process.exitCode = main()
} catch (error) {
  logError(`format-and-lint 실행 실패: ${error.message}`)
  process.exitCode = EXIT_HOOK_ERROR
}
