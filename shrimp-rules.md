# 개발 가이드라인 (AI 에이전트 전용)

> 이 문서는 AI 에이전트가 이 저장소에서 작업할 때 따르는 프로젝트 고유 규칙이다. 일반적인 개발 지식은 포함하지 않는다.
> 충돌 시 우선순위: `AGENTS.md` > 이 문서 > `CLAUDE.md` > 일반 관행

## 1. 프로젝트 개요

- 스택: Next.js 16.5.3 App Router, React 19, TypeScript, Tailwind CSS v3, shadcn/ui(`new-york`, `neutral`), Supabase(`@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.121.0)
- 기능: 이메일 기반 회원가입·로그인·비밀번호 재설정, 로그인 후 페이지(임시 진입점 `/home`), `profiles` 테이블 기반 프로필
- `src/` 디렉터리는 없다. 모든 소스는 루트 직하위에 있다.
- 경로 별칭 `@/*`는 프로젝트 루트를 가리킨다. 예: `import { createClient } from '@/lib/supabase/server'`

## 2. 디렉터리 구조와 책임

| 경로 | 책임 | 수정 시 주의 |
|---|---|---|
| `app/` | 라우트, 레이아웃, 페이지, Route Handler | `app/auth/*/page.tsx`는 대응하는 `components/*-form.tsx`를 렌더링만 한다 |
| `app/auth/confirm/route.ts` | 이메일 링크 `verifyOtp` 처리 | 6장 보안 규칙 적용 |
| `app/home/` | 로그인 후 임시 빈 페이지. Task 002에서 로그인 후 영역으로 재구성 | 인증은 proxy에 맡기고 페이지마다 중복하지 않는다 |
| `components/` | 기능 컴포넌트, 폼 | 비즈니스 로직은 서버 측에 둔다 |
| `components/ui/` | shadcn/ui 생성 코드 | **직접 수정 금지**. 추가는 `npx shadcn@latest add <name>`만 사용 |
| `lib/supabase/client.ts` | 브라우저용 클라이언트 (`createBrowserClient`) | Client Component에서만 import |
| `lib/supabase/server.ts` | 서버용 클라이언트 (`createClient`, async) | Server Component, Route Handler, Server Action에서만 import |
| `lib/supabase/proxy.ts` | `updateSession` (세션 갱신·리다이렉트) | 앱 코드에서 직접 import 금지 |
| `lib/supabase/database.types.ts` | DB 스키마에서 생성된 타입 | **손으로 수정 금지**. 4장 절차로만 갱신 |
| `lib/utils.ts` | `cn()`, `hasEnvVars` | 새 유틸은 이 파일 또는 `lib/` 하위에 추가 |
| `proxy.ts` (루트) | Next.js 16 proxy 진입점 → `updateSession` 호출 | 인증 로직을 여기에 직접 쓰지 않는다 |
| `supabase/migrations/` | 스키마 SQL의 유일한 출처 | 파일명: `YYYYMMDDHHMMSS_설명.sql` |
| `docs/guides/` | 참고 문서 | 코드와 충돌하면 실제 코드를 기준으로 한다 |
| `.claude/` | 팀 공유 에이전트·명령·훅·권한 설정 | 훅 스크립트 수정 시 `settings.json`과 함께 확인 |

## 3. 코드 스타일 (자동 포맷·린트 적용됨)

- **반드시 준수**: 세미콜론 없음, 작은따옴표, 들여쓰기 2칸, Tailwind 클래스 정렬 (`.prettierrc.json`)
- `cn()`과 `cva()` 안의 클래스 문자열도 Tailwind 정렬 대상이다
- 함수는 30줄 이하로 유지한다 (`max-lines-per-function`, 단 빈 줄과 주석 제외). 넘으면 함수를 분리한다
- 매직 넘버 금지. `-1`, `0`, `1`만 허용된다 (`@typescript-eslint/no-magic-numbers`). 나머지는 상수로 분리한다
- 하드코딩된 문자열(경로, 에러 메시지, 역할명 등)은 상수 또는 Enum으로 분리한다
- `==` 금지. `===`만 사용한다 (`eqeqeq`)
- `eval`, `new Function` 금지
- `console.log` 금지. `console.warn`과 `console.error`만 허용한다
- 비동기 호출은 반드시 `await`하거나 명시적으로 처리한다 (`no-floating-promises`)
- 빈 `catch {}` 금지. 에러는 로깅하거나 명시적으로 처리한다
  - 예외: `lib/supabase/server.ts`의 `setAll` 빈 catch는 기존 주석으로 의도가 설명된 경우에만 유지한다
- 주석은 "왜"가 필요한 곳에만 한국어로 작성한다

### 예시

```ts
// 허용
const MAX_FULL_NAME_LENGTH = 50
if (fullName.length > MAX_FULL_NAME_LENGTH) { /* ... */ }

// 금지: 매직 넘버, 세미콜론, 큰따옴표
if (fullName.length > 50) { /* ... */ };
const msg = "오류";
```

## 4. 기능 구현 표준

### 4-1. Supabase 클라이언트 사용

- **서버 코드**: 반드시 `const supabase = await createClient()`를 함수 안에서 호출한다
  - 모듈 전역 변수나 캐시에 클라이언트를 저장하지 않는다 (Fluid compute 주석 참고)
- **클라이언트 코드**: `lib/supabase/client.ts`의 클라이언트만 사용한다
- **사용자 확인**: `supabase.auth.getClaims()`를 사용한다. `getSession()`으로 인증 판단하지 않는다
- **제네릭**: 세 클라이언트 모두 `Database` 타입을 받는다. 타입 없이 `createClient`를 직접 호출하지 않는다

### 4-2. 보호 페이지 추가

1. 로그인 후 페이지는 `app/<경로>/page.tsx`에 만든다. 로그인 후 영역의 폴더 구조는 Task 002에서 확정하며, 확정 전까지 이 절차는 임시다
2. 동적 데이터 조회 컴포넌트는 `<Suspense>`로 감싼다 (`cacheComponents: true`, `app/page.tsx`의 `AuthButton` 패턴)
3. 미인증 사용자 처리는 `proxy.ts` 흐름에 맡긴다. 페이지마다 중복 로직을 쓰지 않는다. 단, 페이지 내부에서 claims가 없으면 `redirect('/auth/login')`을 호출한다

### 4-3. 공개 페이지 추가

1. 페이지를 만든다
2. **반드시** `lib/supabase/proxy.ts`의 리다이렉트 예외 조건을 함께 수정한다
   - 현재 예외: `/`, `/auth/*`, `/login*`
3. 예외 경로를 추가한 이유를 PR 설명 또는 커밋 메시지에 적는다

### 4-4. 인증 페이지 추가 또는 수정

- 페이지는 `app/auth/<이름>/page.tsx`, 폼은 `components/<이름>-form.tsx`에 둔다
- 폼 컴포넌트는 `'use client'`를 선언하고 브라우저 클라이언트를 사용한다
- 이메일 링크 흐름은 `app/auth/confirm/route.ts`를 거친다 (`token_hash`, `type`, `next` 파라미터)

### 4-5. 스키마 변경 (DB)

모든 스키마 변경은 아래 순서를 따른다. 순서를 바꾸지 않는다.

1. `supabase/migrations/`에 새 SQL 파일을 만든다. 기존 마이그레이션 파일은 수정하지 않는다
2. 새 테이블은 `profiles` 파일과 같은 방식으로 작성한다
   - `alter table ... enable row level security;`를 반드시 포함한다
   - `revoke all ... from anon, authenticated;` 후 필요한 권한만 컬럼 단위로 `grant`한다
   - `update`는 `grant update (컬럼, ...)`로 허용 컬럼만 명시한다
   - 클라이언트 insert가 필요 없으면 `revoke insert`를 명시하고, 가입 트리거 같은 서버 경로를 쓴다
   - RLS 정책은 `(select auth.uid())` 형태를 사용한다
   - 트리거 함수는 `security definer`와 `set search_path = ''`를 함께 쓴다
3. Supabase MCP의 `generate_typescript_types` 또는 Supabase CLI로 `lib/supabase/database.types.ts`를 다시 생성한다
4. `npm run typecheck`를 실행한다
5. 스키마 변경 시 `execute_sql`, `apply_migration`은 **사용자 승인 후에만** 실행한다 (`.claude/settings.json`의 ask 목록)

#### 스키마 예시

| 허용 | 금지 |
|---|---|
| `grant update (username, full_name) on public.profiles to authenticated;` | `grant update on public.profiles to authenticated;` (전체 컬럼 허용) |
| 새 테이블에 `enable row level security` 명시 | RLS 없이 테이블 생성 |
| `database.types.ts`를 생성 도구로 재생성 | `database.types.ts`를 손으로 편집 |
| 새 마이그레이션 파일 추가 | 기존 마이그레이션 파일 수정 |
| `profiles.email`은 `sync_profile_email` 트리거로만 갱신 | 클라이언트에서 `email` 업데이트 허용 |

### 4-6. 환경 변수

- 필요 변수: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- 새 환경 변수는 `.env.local`에만 기록하고 코드에는 `process.env.NAME`으로만 참조한다
- `.env*` 파일은 읽거나 편집하지 않는다 (`.claude/settings.json` deny)
- `NEXT_PUBLIC_` 접두사가 없는 비밀 값을 클라이언트 컴포넌트에서 참조하지 않는다
- 환경 변수 존재 여부 검사는 `lib/utils.ts`의 `hasEnvVars`만 사용한다
  - 이 값은 문자열 또는 `undefined`다. `if (!hasEnvVars)` 형태로만 쓴다. `=== false`로 비교하지 않는다

### 4-7. shadcn/ui 컴포넌트

- 추가: `npx shadcn@latest add <name>` 또는 `mcp__shadcn__*` 도구 사용
- 수정: `components/ui/` 파일을 직접 고치지 않는다. 래퍼 컴포넌트를 `components/`에 만든다
- 스타일 결합은 `cn()`을 사용한다

### 4-8. Next.js 코드 작성

- Next.js 코드를 쓰기 전에 `node_modules/next/dist/docs/`의 관련 가이드를 읽는다 (`AGENTS.md`)
- `AGENTS.md`의 `BEGIN:nextjs-agent-*` 블록은 `next dev`가 생성한다. 삭제하지 않는다

## 5. 프레임워크·라이브러리 사용 표준

| 항목 | 규칙 |
|---|---|
| `next`, `eslint-config-next` | 같은 메이저 버전(16)으로 함께 올린다 |
| `@supabase/ssr`, `@supabase/supabase-js` | 버전 고정 목적이다. 올리기 전에 `npm run check`와 로그인 흐름을 확인한다 |
| 새 라이브러리 | 추가 전에 이유와 대안을 사용자에게 설명하고 승인받는다. 승인 없이 `npm install`하지 않는다 (ask 목록) |
| 테스트 러너 | Vitest. `npm run test`로 실행한다. 다른 프레임워크 추가는 사용자에게 확인받는다 |
| `next-themes` | 테마는 `app/layout.tsx`의 ThemeProvider(class 방식)를 통해서만 제어한다 |
| Tailwind | v3 기준이다. v4 문법을 쓰지 않는다 |

## 6. 보안 규칙 (필수)

- **입력 검증**: 모든 Server Action, Route Handler의 외부 입력은 사용 전에 검증한다
- **오픈 리다이렉트 방지**: `next` 같은 리다이렉트 파라미터는 `/`로 시작하는 내부 경로만 허용한다. `//`로 시작하는 값은 거부한다
  - 현재 `app/auth/confirm/route.ts`는 `next`를 검증 없이 `redirect(next)`한다. 이 파일을 수정할 때 반드시 검증을 추가한다
- **쿼리 문자열 인코딩**: 에러 메시지를 URL에 넣을 때 `encodeURIComponent`를 사용한다
  - 현재 `app/auth/confirm/route.ts`의 `redirect(\`/auth/error?error=${error?.message}\`)`는 인코딩하지 않는다. 이 파일을 수정할 때 함께 고친다
- **출력 인코딩**: JSX 출력은 React 기본 이스케이프를 사용한다. `dangerouslySetInnerHTML`을 쓰지 않는다 (`react/no-danger` 경고)
- **권한**: 클라이언트 측 권한 검사에만 의존하지 않는다. RLS와 `grant`로 DB에서 막는다
- **`service_role` 키**: 코드, 로그, 클라이언트 번들에 넣지 않는다. 서버 전용 환경 변수로만 참조한다
- **Supabase SQL 실행**: SQL은 원격 DB에서 실행된다. 서버 파일 읽기나 OS 명령을 SQL로 실행하지 않는다

## 7. 다중 파일 동기화 규칙

한 파일을 바꾸면 아래 파일도 **같은 작업에서** 함께 수정한다.

| 변경 내용 | 함께 수정할 파일 |
|---|---|
| 공개 페이지 추가 | `proxy.ts` 또는 `lib/supabase/proxy.ts`의 리다이렉트 예외 조건 |
| 인증 경로(`/auth/*`) 이름 변경 | `lib/supabase/proxy.ts`, `components/auth-button.tsx`, `components/login-form.tsx` 등 `/auth/login` 링크 전체 |
| `profiles` 컬럼 추가 | 새 마이그레이션 파일, `lib/supabase/database.types.ts`(재생성), 업데이트 폼 컴포넌트, RLS `grant update` 목록 |
| 새 Supabase 테이블 추가 | 새 마이그레이션 파일, `database.types.ts`(재생성) |
| 환경 변수 추가 | `.env.local`(사용자가 직접 관리), `lib/utils.ts`의 검사 로직, README의 설정 안내 |
| 훅 스크립트 수정 | `.claude/settings.json`의 훅 등록과 `.claude/hooks/lib.mjs` |
| 페이지 또는 컴포넌트 이름 변경 | `import` 경로 전체 검색(`@/` 별칭 포함) |
| `package.json`의 스크립트 변경 | `CLAUDE.md`의 명령어 섹션, `lint-staged.config.mjs`, `.husky/pre-commit` |

## 8. 작업 절차

1. 파일을 수정하기 전에 변경할 파일 목록과 이유를 사용자에게 먼저 설명한다
2. 한 번에 많은 파일을 수정하지 않는다. 기능 단위로 나눈다
3. 편집 후 PostToolUse 훅이 `prettier --write`와 `eslint --fix`를 실행한다. 남은 오류는 직접 수정한다
4. 작업 완료 전에 `npm run check`(lint + format:check + typecheck)를 실행한다
5. TS 파일이 바뀌었으면 Stop 훅이 `typecheck`를 실행한다. 실패하면 완료로 보고하지 않는다
6. 커밋은 작은 단위로 나눈다. 메시지는 한글, 브랜치는 `feature/기능명` 또는 `fix/버그명`을 따른다

## 9. 의사결정 기준

```
요청을 받았을 때
├── DB 스키마 변경인가?
│   ├── 예 → 4-5 절차. 원격 적용(apply_migration, execute_sql)은 사용자 승인 후 실행
│   └── 아니오 ↓
├── 새 라이브러리 추가인가?
│   ├── 예 → 이유와 대안을 먼저 설명하고 승인받기
│   └── 아니오 ↓
├── components/ui/ 수정인가?
│   ├── 예 → 중단. 래퍼 컴포넌트를 components/에 만든다
│   └── 아니오 ↓
├── 인증이 필요 없는 경로를 추가하는가?
│   ├── 예 → 4-3 절차. proxy.ts 예외 조건 동시 수정
│   └── 아니오 ↓
└── 일반 기능 구현 → 4장 표준 + 3장 스타일 + 6장 보안 적용
```

- 요구사항이 모호하면 기존 코드 패턴(`app/home/page.tsx`, `components/auth-button.tsx`)을 우선 따른다
- 규칙끼리 충돌하면 `AGENTS.md` → 이 문서 → `CLAUDE.md` 순으로 적용한다

## 10. 금지 사항

- **`components/ui/` 파일 직접 수정**
- **`lib/supabase/database.types.ts` 손 편집**
- **기존 마이그레이션 파일 수정** (새 파일로 추가)
- **`.env*` 파일 읽기 또는 편집**
- **`git push --force`, `git push -f`, `--no-verify` 커밋**
- **확인 없이 `npm install`, `git push`, `git reset --hard`, 재귀 삭제 실행**
- **`proxy.ts`/`lib/supabase/proxy.ts`의 `getClaims()` 제거** (세션 로그아웃 문제 발생)
- **`updateSession`의 `supabaseResponse`를 새 응답으로 교체하면서 쿠키 복사를 생략하는 것**
- **모듈 전역에 Supabase 서버 클라이언트 저장**
- **클라이언트 컴포넌트에서 `service_role` 키 사용**
- **로그인 리다이렉트 경로를 검증 없이 사용자 입력으로 설정하는 것**
- **테스트 프레임워크를 사용자 확인 없이 추가하는 것**
- **`--no-verify`, `eslint-disable`로 규칙을 우회하는 것** (정당한 사유와 주석이 있을 때만 예외)

## 11. 현재 알려진 이슈 (수정 시 함께 해결)

| 위치 | 문제 | 필요한 조치 |
|---|---|---|
| `app/auth/confirm/route.ts` | `next` 파라미터 미검증 | 내부 경로 검증 추가 |
| `app/auth/confirm/route.ts` | `error.message` 미인코딩 | `encodeURIComponent` 적용 |
| `lib/utils.ts` | `hasEnvVars`는 boolean이 아니라 문자열 또는 `undefined` | `CLAUDE.md`의 "false" 표현과 맞추거나 `Boolean(...)`으로 명시 |
| `docs/guides/nextjs-15.md`, `docs/guides/project-structure.md` | Next.js 15, `src/` 구조 전제 | 현재 코드 기준으로 판단. 문서를 근거로 `src/`를 만들지 않는다 |
