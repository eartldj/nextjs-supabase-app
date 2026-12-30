'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { GROUP_MESSAGES } from '@/lib/constants/group-messages'
import {
  GROUP_LOG_MESSAGES,
  GROUP_RPC,
  GROUP_RPC_ERROR,
  GROUP_TABLE,
  UUID_PATTERN,
} from '@/lib/constants/group-rpc'
import { INVITE_CODE_PATTERN } from '@/lib/constants/invite'
import {
  INVITE_MESSAGES,
  INVITE_SHARE_MESSAGES,
} from '@/lib/constants/invite-messages'
import {
  buildGroupPath,
  buildOwnerLoginHref,
  AUTH_LOGIN_PATH,
  buildAuthHref,
  buildInvitePath,
  HOME_PATH,
} from '@/lib/constants/routes'
import { clearGoneSession } from '@/lib/auth/clear-gone-session'
import { toSafeNextPath } from '@/lib/auth/next-path'
import { resolveInviteDestination } from '@/lib/invite/join-invite'
import { toLogReason } from '@/lib/supabase/to-log-reason'
import { createClient } from '@/lib/supabase/server'
import { createSignedInClient } from '@/lib/supabase/signed-in-client'
import {
  hasGroupFormErrors,
  validateGroupForm,
  type GroupFormErrors,
} from '@/lib/validation/group'

export type CreateGroupResult = {
  errors: GroupFormErrors | null
  message: string | null
}

export type GroupActionResult = {
  message: string | null
}

function failure(message: string): CreateGroupResult {
  return { errors: null, message }
}

// 클라이언트 검증은 우회될 수 있으므로 서버에서 다시 검증한다.
// 성공하면 모임 상세로 이동하고, 실패할 때만 결과를 돌려준다.
export async function createGroupAction(
  name: string,
  description: string,
): Promise<CreateGroupResult> {
  if (typeof name !== 'string' || typeof description !== 'string') {
    return failure(GROUP_MESSAGES.NEW_SAVE_FAILED)
  }
  const errors = validateGroupForm(name, description)
  if (hasGroupFormErrors(errors)) return { errors, message: null }

  const supabase = await createSignedInClient()
  if (!supabase) return failure(GROUP_MESSAGES.LOGIN_REQUIRED)

  const { data: groupId, error } = await supabase.rpc(GROUP_RPC.CREATE, {
    p_name: name,
    p_description: description,
  })
  if (error || !groupId) {
    console.error(GROUP_LOG_MESSAGES.CREATE_FAILED, toLogReason(error))
    return failure(GROUP_MESSAGES.NEW_SAVE_FAILED)
  }
  // redirect는 예외로 동작하므로 try 밖에서 호출한다
  redirect(buildGroupPath(groupId))
}

// 주최자만 수정할 수 있다. 권한은 RLS가 판단하고, 0건이면 권한이 없거나 모임이 없는 것이다.
export async function updateGroupAction(
  groupId: string,
  name: string,
  description: string,
): Promise<CreateGroupResult> {
  if (
    typeof groupId !== 'string' ||
    !UUID_PATTERN.test(groupId) ||
    typeof name !== 'string' ||
    typeof description !== 'string'
  ) {
    return failure(GROUP_MESSAGES.EDIT_SAVE_FAILED)
  }
  const errors = validateGroupForm(name, description)
  if (hasGroupFormErrors(errors)) return { errors, message: null }

  const supabase = await createSignedInClient()
  if (!supabase) return failure(GROUP_MESSAGES.LOGIN_REQUIRED)

  const { data, error } = await supabase
    .from(GROUP_TABLE.GROUPS)
    .update({ name: name.trim(), description: description.trim() || null })
    .eq('id', groupId)
    .select('id')
  if (error || data.length === 0) {
    console.error(GROUP_LOG_MESSAGES.UPDATE_FAILED, toLogReason(error))
    return failure(GROUP_MESSAGES.EDIT_SAVE_FAILED)
  }
  revalidatePath(buildGroupPath(groupId))
  redirect(buildGroupPath(groupId))
}

// 주최자만 삭제할 수 있고 이벤트가 있는 모임은 DB 함수가 거절한다.
export async function deleteGroupAction(
  groupId: string,
): Promise<GroupActionResult> {
  if (typeof groupId !== 'string' || !UUID_PATTERN.test(groupId)) {
    return { message: GROUP_MESSAGES.DELETE_FAILED }
  }
  const supabase = await createSignedInClient()
  if (!supabase) return { message: GROUP_MESSAGES.LOGIN_REQUIRED }

  const { error } = await supabase.rpc(GROUP_RPC.DELETE, {
    p_group_id: groupId,
  })
  if (error) {
    console.error(GROUP_LOG_MESSAGES.DELETE_FAILED, toLogReason(error))
    return {
      message:
        error.message === GROUP_RPC_ERROR.HAS_EVENTS
          ? GROUP_MESSAGES.DELETE_HAS_EVENTS
          : GROUP_MESSAGES.DELETE_FAILED,
    }
  }
  revalidatePath(HOME_PATH)
  redirect(HOME_PATH)
}

async function isOwnGroup(
  supabase: Awaited<ReturnType<typeof createClient>>,
  groupId: string,
): Promise<boolean> {
  const { data: claims } = await supabase.auth.getClaims()
  const { data, error } = await supabase
    .from(GROUP_TABLE.GROUPS)
    .select('owner_id')
    .eq('id', groupId)
    .maybeSingle()
  if (error) console.error(GROUP_LOG_MESSAGES.FETCH_GROUP, toLogReason(error))
  return data !== null && data.owner_id === claims?.claims.sub
}

// 초대 코드로 모임에 가입한다. 이미 멤버여도 같은 모임 상세로 이동한다.
// 주최자 세션이면 참여할 계정으로 로그인하도록 로그인 화면으로 보낸다.
// 코드가 없는지 틀렸는지 구분하지 않고 같은 문구를 돌려준다.
export async function joinGroupAction(
  code: string,
): Promise<GroupActionResult> {
  if (typeof code !== 'string' || !INVITE_CODE_PATTERN.test(code)) {
    return { message: INVITE_MESSAGES.GROUP_JOIN_FAILED }
  }
  const supabase = await createSignedInClient()
  // 초대 화면을 연 뒤 세션이 끊겼을 수 있어 로그인 후 이 초대로 돌아오게 한다
  if (!supabase) {
    redirect(buildAuthHref(AUTH_LOGIN_PATH, buildInvitePath(code)))
  }

  const { data: groupId, error } = await supabase.rpc(GROUP_RPC.JOIN, {
    p_code: code,
  })
  if (error || !groupId) {
    console.error(GROUP_LOG_MESSAGES.JOIN_FAILED, toLogReason(error))
    if (await clearGoneSession(supabase)) {
      redirect(buildAuthHref(AUTH_LOGIN_PATH, buildInvitePath(code)))
    }
    return { message: INVITE_MESSAGES.GROUP_JOIN_FAILED }
  }
  if (await isOwnGroup(supabase, groupId)) redirect(buildOwnerLoginHref(code))
  redirect(buildGroupPath(groupId))
}

// 로그인 직후에 부른다. 주최자로 다시 로그인해도 상세로 보내 로그인 화면이 반복되지 않는다.
export async function joinAfterLoginAction(nextPath: string): Promise<string> {
  const safePath = toSafeNextPath(
    typeof nextPath === 'string' ? nextPath : null,
  )
  const supabase = await createSignedInClient()
  return supabase ? resolveInviteDestination(supabase, safePath) : safePath
}

// 주최자만 재발급할 수 있다. 권한은 DB 함수가 판단하고, 성공하면 상세를 다시 불러온다.
export async function reissueGroupInviteAction(
  groupId: string,
): Promise<GroupActionResult> {
  if (typeof groupId !== 'string' || !UUID_PATTERN.test(groupId)) {
    return { message: INVITE_SHARE_MESSAGES.REISSUE_FAILED }
  }
  const supabase = await createSignedInClient()
  if (!supabase) return { message: GROUP_MESSAGES.LOGIN_REQUIRED }

  const { error } = await supabase.rpc(GROUP_RPC.REISSUE_INVITE_CODE, {
    p_group_id: groupId,
  })
  if (error) {
    console.error(GROUP_LOG_MESSAGES.REISSUE_FAILED, toLogReason(error))
    return { message: INVITE_SHARE_MESSAGES.REISSUE_FAILED }
  }
  revalidatePath(buildGroupPath(groupId))
  return { message: INVITE_SHARE_MESSAGES.REISSUE_DONE }
}
