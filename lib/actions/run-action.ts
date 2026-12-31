import { unstable_rethrow } from 'next/navigation'

import { ACTION_REQUEST_LOG_MESSAGE } from '@/lib/constants/ui-messages'

// 네트워크가 끊기면 Server Action 호출 자체가 실패한다.
// 오류 화면으로 넘어가면 입력값이 사라지므로 안내용 결과로 바꿔 돌려준다.
export async function runAction<T>(
  action: () => Promise<T>,
  fallback: T,
): Promise<T> {
  try {
    return await action()
  } catch (error) {
    // 액션의 redirect()는 Next.js가 처리해야 한다
    unstable_rethrow(error)
    console.error(ACTION_REQUEST_LOG_MESSAGE, error)
    return fallback
  }
}
