'use server'

import { revalidatePath } from 'next/cache'

import { PROFILE_LOG_MESSAGES, PROFILE_TABLE } from '@/lib/constants/profile-db'
import { LANDING_PATH } from '@/lib/constants/routes'
import { SETTINGS_MESSAGES } from '@/lib/constants/settings-messages'
import { toLogReason } from '@/lib/supabase/to-log-reason'
import { createClient } from '@/lib/supabase/server'
import { validateDisplayName } from '@/lib/validation/display-name'

export type UpdateDisplayNameResult = {
  saved: boolean
  message: string
}

function failure(message: string): UpdateDisplayNameResult {
  return { saved: false, message }
}

// 클라이언트 검증은 우회될 수 있어 다시 검증하고, 대상 ID는 세션에서만 읽는다.
// 정지 계정 등 RLS에 막히면 오류 없이 0건이 되므로 갱신된 행을 확인한다.
export async function updateDisplayNameAction(
  name: string,
): Promise<UpdateDisplayNameResult> {
  if (typeof name !== 'string') return failure(SETTINGS_MESSAGES.SAVE_FAILED)
  const invalid = validateDisplayName(name)
  if (invalid) return failure(invalid)

  const supabase = await createClient()
  const { data: claims } = await supabase.auth.getClaims()
  if (!claims) return failure(SETTINGS_MESSAGES.LOGIN_REQUIRED)

  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .update({ full_name: name.trim() })
    .eq('id', claims.claims.sub)
    .select('id')
  if (error || data.length === 0) {
    console.error(PROFILE_LOG_MESSAGES.UPDATE_NAME, toLogReason(error))
    return failure(SETTINGS_MESSAGES.SAVE_FAILED)
  }
  // 이름은 모임·이벤트 화면에도 보이므로 전체를 다시 읽게 한다
  revalidatePath(LANDING_PATH, 'layout')
  return { saved: true, message: SETTINGS_MESSAGES.SAVE_DONE }
}
