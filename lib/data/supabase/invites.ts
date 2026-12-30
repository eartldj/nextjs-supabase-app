// 초대 미리보기의 Supabase 구현. 비로그인도 부르므로 DB 함수가 돌려주는 값만 화면에 옮긴다.
import { EVENT_LOG_MESSAGES, EVENT_RPC } from '@/lib/constants/event-rpc'
import { GROUP_LOG_MESSAGES, GROUP_RPC } from '@/lib/constants/group-rpc'
import { INVITE_CODE_PATTERN, INVITE_KIND } from '@/lib/constants/invite'
import { toStorageImageUrl } from '@/lib/data/image-url'
import type { GroupInviteDetail, InvitePreview } from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'

type ServerClient = Awaited<ReturnType<typeof createClient>>

// 실패해도 참여는 할 수 있도록 null을 돌려준다.
async function fetchGroupInviteDetail(
  supabase: ServerClient,
  inviteCode: string,
): Promise<GroupInviteDetail | null> {
  const { data, error } = await supabase.rpc(GROUP_RPC.GET_INVITE_DETAIL, {
    p_code: inviteCode,
  })
  if (error) console.error(GROUP_LOG_MESSAGES.FETCH_INVITE_DETAIL, error)
  const row = data?.[0]
  if (!row) return null
  return {
    name: row.name,
    description: row.description,
    imageUrl: toStorageImageUrl(row.image_url),
    memberCount: row.member_count,
    hostName: row.owner_name,
    hostAvatarUrl: toStorageImageUrl(row.owner_avatar_url),
  }
}

export async function getInvitePreview(
  inviteCode: string,
): Promise<InvitePreview | null> {
  if (!INVITE_CODE_PATTERN.test(inviteCode)) return null
  const supabase = await createClient()
  const { data, error } = await supabase.rpc(EVENT_RPC.PREVIEW_INVITE, {
    p_code: inviteCode,
  })
  if (error) console.error(EVENT_LOG_MESSAGES.FETCH_PREVIEW, error)
  const row = data?.[0]
  if (!row) return null
  if (row.kind === INVITE_KIND.GROUP) {
    const detail = await fetchGroupInviteDetail(supabase, inviteCode)
    return { kind: INVITE_KIND.GROUP, detail }
  }
  return {
    kind: INVITE_KIND.EVENT,
    title: row.title,
    startsAt: row.starts_at,
  }
}
