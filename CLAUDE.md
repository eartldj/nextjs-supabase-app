# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 명령어

- 개발 서버: `npm run dev`
- 빌드 / 실행: `npm run build` / `npm run start`
- 린트: `npm run lint` (자동 수정은 `npm run lint:fix`). `eslint.config.mjs`는 `eslint-config-next`와 `eslint-config-prettier/flat`을 import. 타입 정보가 필요한 규칙은 `*.ts`, `*.tsx`에만 적용
- 포맷: `npm run format` / `npm run format:check`. 규칙은 `.prettierrc.json` (작은따옴표, 세미콜론 없음, 2칸, Tailwind 클래스 정렬). `*.md`와 생성 파일은 `.prettierignore`로 제외
- 타입 체크: `npm run typecheck` (`next typegen && tsc --noEmit`)
- 전체 검사: `npm run check` (lint + format:check + typecheck + test)
- 커밋 훅: `husky` + `lint-staged`. `git commit` 때 스테이지된 파일에 `eslint --fix`와 `prettier --write`를 실행하고, TS 파일이 있으면 `npm run typecheck`를 실행. 설정은 `lint-staged.config.mjs`, `.husky/pre-commit`. `--no-verify`로 우회하지 말 것
- 테스트: Vitest 4 (`npm run test`, 감시 모드 `npm run test:watch`, 일부만 `npm run test -- lib/auth`). 대상은 `lib/**/*.test.ts`이며 대상 파일 옆에 두고, node 환경에서 순수 함수만 검사. 원격 Supabase를 호출하지 않고 가짜 값만 사용. 컴포넌트·DB 권한·E2E 자동화는 없음
- `vitest`를 직접 실행하지 말고 `npm run test`를 쓸 것. `scripts/run-vitest.mjs`가 Windows의 소문자 드라이브 경로(`c:\`)에서 모든 테스트가 실패하는 문제를 막음
- Vitest 5는 `@types/node` 22 이상이 필요함. 올릴 때는 `@types/node`와 함께 올릴 것
- 환경변수: `.env.local`에 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 필요. `.env*.local`은 gitignore 대상
- `NEXT_PUBLIC_SITE_URL`은 Vercel Production에만 설정하는 기준 주소(초대 링크, 메일 링크, 메타데이터). 로컬에는 두지 않음
- 환경변수가 없으면 `lib/utils.ts`의 `hasEnvVars`가 false가 되어 proxy 인증 검사를 건너뜀. 별도 경고는 표시하지 않음

## Claude Code 설정 (`.claude/settings.json`, 팀 공유)

- PostToolUse(`Edit|Write`): 편집한 파일에 `prettier --write`와 `eslint --fix`를 실행하고, 남은 오류는 Claude에게 전달 (`.claude/hooks/format-and-lint.mjs`)
- Stop: TS 파일이 바뀐 경우에만 타입 체크 (`.claude/hooks/typecheck-on-stop.mjs`). `stop_hook_active`면 다시 막지 않음
- deny: `.env*` 읽기·편집, force push, `--no-verify` 커밋
- ask: `git push`, `npm install`, 재귀 삭제, Supabase MCP의 `execute_sql`, `apply_migration`, `deploy_edge_function` 등 원격 DB·배포 작업
- 개인 설정 `.claude/settings.local.json`은 gitignore 대상이며, 프로젝트 deny와 ask가 개인 allow보다 우선

## 구조 개요

루트에 `app/`, `components/`, `lib/`, `supabase/`, `docs/`가 있음. `src/` 디렉터리는 없음. 경로 별칭 `@/*`는 프로젝트 루트를 가리킴.

### 요청 흐름과 세션 갱신

- `proxy.ts`(Next.js 16에서 middleware 역할)가 `lib/supabase/proxy.ts`의 `updateSession`을 호출
- `updateSession`은 매 요청마다 `auth.getClaims()`로 세션을 갱신하고 쿠키를 동기화. 비로그인 사용자는 `/auth/login`으로 리다이렉트
- 리다이렉트 예외 경로: `/`, `/auth/*`, `/login*`. `/login`은 현재 라우트가 없음. 공개 페이지를 추가하면 이 목록을 같이 수정할 것
- `updateSession`이 만든 `supabaseResponse`는 그대로 반환해야 함. `NextResponse.next()`로 새 응답을 만들 때 쿠키를 복사하지 않으면 세션이 어긋나 사용자가 무작위로 로그아웃됨 (파일 내 주석 참고)

### Supabase 클라이언트 3종 (`lib/supabase/`)

- `client.ts`: 브라우저(Client Component)용. `createBrowserClient`
- `server.ts`: Server Component / Route Handler / Server Action용. `cookies()`를 쓰므로 `async`. 모듈 전역에 캐시하지 말고 호출할 때마다 `createClient()`를 실행할 것
- `proxy.ts`: proxy 전용. 앱 코드에서 직접 쓰지 않음
- 세 클라이언트 모두 `database.types.ts`의 `Database` 타입을 제네릭으로 받음

### 인증 흐름

- 인증 페이지: `app/auth/{login,sign-up,forgot-password,update-password,sign-up-success,error}/page.tsx`가 루트 `components/`의 `*-form.tsx`를 렌더링
- 이메일 링크 확인: `app/auth/confirm/route.ts`가 `token_hash`와 `type`으로 `verifyOtp`를 호출한 뒤 `next` 파라미터 경로로 리다이렉트
- 현재 사용자 확인은 `auth.getClaims()`를 사용 (`lib/supabase/proxy.ts`)
- 로그인 후 영역의 임시 진입점은 `app/home/` (빈 페이지). Task 002에서 로그인 후 영역을 route group으로 재구성 예정. 네비게이션은 `AuthButton`과 `ThemeSwitcher`를 사용

### DB 스키마와 권한

`supabase/migrations/20261222070433_recreate_profiles_table.sql`이 현재 스키마의 전부. 테이블은 `public.profiles` 하나.

- `profiles.id`는 `auth.users.id`와 1:1. 가입 시 `handle_new_user` 트리거가 행을 만들므로 클라이언트는 insert할 수 없음 (`revoke`)
- RLS로 본인 행만 select/update 가능. update 가능한 컬럼은 `username`, `full_name`, `avatar_url`뿐 (`grant update (...)`)
- `email`은 사용자가 수정할 수 없고, `auth.users`의 이메일이 바뀔 때 `sync_profile_email` 트리거로만 갱신
- `username`은 `^[a-zA-Z0-9_]{3,30}$` 체크 + 소문자 기준 유니크 인덱스
- `service_role`만 전체 권한
- 새 테이블은 이 파일과 같은 방식으로 RLS를 켜고 `grant`를 컬럼 단위로 명시할 것
- `lib/supabase/database.types.ts`는 스키마에서 생성되는 타입. 스키마를 바꾸면 Supabase MCP의 `generate_typescript_types`나 Supabase CLI로 다시 생성하고, 손으로 고치지 말 것

### UI와 설정

- shadcn/ui: `components.json`에 `new-york` 스타일, `neutral` 베이스 컬러, CSS 변수 사용. 기본 컴포넌트는 `components/ui/`에 있고, 추가는 `npx shadcn@latest add <name>`
- 클래스 병합은 `lib/utils.ts`의 `cn()` (clsx + tailwind-merge)
- 테마: `app/layout.tsx`의 `next-themes` ThemeProvider (class 방식). 테마 토글 UI는 없음(설정 화면에서 삭제됨)
- Tailwind CSS v3 (`tailwind.config.ts`, `tailwindcss ^3.4.1`)
- `next.config.ts`에 `cacheComponents: true`가 켜져 있음. 동적 데이터를 읽는 컴포넌트를 `<Suspense>`로 감싸는 패턴이 이 설정에 맞춘 것으로 보임 (기존 예시 `UserDetails`는 Task 001에서 삭제됨. 현재 예시는 `app/page.tsx`의 `AuthButton`)

## 작업 시 주의

- 목록 조회는 `lib/data/read-all.ts`의 `readAllRows`로 읽고 마지막 정렬 기준에 `id`를 둘 것. API max rows(기본 1,000)를 넘으면 오류 없이 잘림
- 조회 정책은 `private.my_*_ids` 함수를 씀. `private.is_*` 판별 함수의 조건을 바꾸면 함께 바꿀 것 (`docs/DATABASE.md` 6.5절)
- `AGENTS.md`에 따라 Next.js 관련 코드를 쓰기 전에 `node_modules/next/dist/docs/`를 확인할 것. 설치 버전은 Next.js 16.5.3(`^16.5.3`)이며 학습 데이터의 Next.js와 API가 다를 수 있음
- `next`와 `eslint-config-next`는 같은 메이저 버전(16)으로 맞춰져 있음. 업그레이드 시 두 패키지를 함께 올릴 것
- `docs/guides/project-structure.md`는 `src/` 구조를, `docs/guides/nextjs-15.md`는 Next.js 15.5.3을 전제로 함. 현재 코드와 맞지 않으므로 판단은 실제 코드를 기준으로 할 것
- `@supabase/ssr`(`^0.12.7`), `@supabase/supabase-js`(`^2.121.0`)는 버전을 고정해 둠. 올릴 때는 `npm run check`와 로그인 흐름을 확인한 뒤 올릴 것