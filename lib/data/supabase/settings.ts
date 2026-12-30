// 본인 설정 조회. profiles_select_own 정책이 본인 행만 돌려준다.
import {
  PROFILE_COLUMNS,
  PROFILE_LOG_MESSAGES,
  PROFILE_TABLE,
} from '@/lib/constants/profile-db'
import { toStorageImageUrl } from '@/lib/data/image-url'
import type { OwnSettings } from '@/lib/data/repository'
import { createClient } from '@/lib/supabase/server'

export async function getOwnSettings(
  viewerId: string | null,
): Promise<OwnSettings | null> {
  if (viewerId === null) return null
  const supabase = await createClient()
  const { data, error } = await supabase
    .from(PROFILE_TABLE)
    .select(PROFILE_COLUMNS)
    .eq('id', viewerId)
    .maybeSingle()
  if (error) console.error(PROFILE_LOG_MESSAGES.FETCH, error)
  if (!data) return null
  return {
    displayName: data.full_name ?? '',
    email: data.email,
    avatarUrl: toStorageImageUrl(data.avatar_url),
    joinedAt: data.created_at,
  }
}
