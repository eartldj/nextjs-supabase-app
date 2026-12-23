import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

// Claude Code 훅 종료 코드. 2는 stderr를 Claude에게 전달하고 동작을 막는다
export const EXIT_OK = 0
export const EXIT_HOOK_ERROR = 1
export const EXIT_BLOCK = 2

export const PROJECT_DIR = process.env.CLAUDE_PROJECT_DIR || process.cwd()
export const MAX_OUTPUT_LINES = 60

const LOG_PREFIX = '[claude-hook]'

export function readStdinJson() {
  const raw = fs.readFileSync(0, 'utf8')
  return raw.trim() === '' ? {} : JSON.parse(raw)
}

export function logError(message) {
  process.stderr.write(`${LOG_PREFIX} ${message}\n`)
}

// shell을 거치지 않고 node로 직접 실행한다. Windows에서 npx.cmd 및 따옴표 문제를 피하기 위함
export function runProjectBin(relativeBin, args) {
  return spawnSync(
    process.execPath,
    [path.join(PROJECT_DIR, relativeBin), ...args],
    {
      cwd: PROJECT_DIR,
      encoding: 'utf8',
      windowsHide: true,
    },
  )
}

export function runGit(args) {
  return spawnSync('git', args, {
    cwd: PROJECT_DIR,
    encoding: 'utf8',
    windowsHide: true,
  })
}

export function trimOutput(text) {
  return text.split('\n').slice(0, MAX_OUTPUT_LINES).join('\n')
}

// 프로젝트 밖의 파일(예: 홈 디렉터리 설정)을 훅이 건드리지 않도록 경계를 확인한다
export function isInsideProject(absolutePath) {
  const relative = path.relative(PROJECT_DIR, absolutePath)
  return (
    relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative)
  )
}
