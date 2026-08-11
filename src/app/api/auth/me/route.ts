import { ok, unauthorized, unexpected } from '@/lib/api/response'
import { createSupabaseServerClient, getAuthUser } from '@/lib/supabase/server'
import { PROFILE_IMAGE_BUCKET, publicImageUrl } from '@/lib/supabase/storage'

/**
 * 지금 로그인한 사용자. 화면이 세션을 확인하는 유일한 통로다.
 * 로그아웃 상태면 401 — 화면이 로그인 여부로 분기할 수 있게 한다.
 */
export type Me = {
  userId: string
  email: string | null
  nickname: string | null
  avatarUrl: string | null
}

export async function GET() {
  const supabase = await createSupabaseServerClient()
  const user = await getAuthUser(supabase)

  if (!user) return unauthorized()

  const { data: profile, error } = await supabase
    .from('profile')
    .select('nickname, image_path')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) return unexpected('GET /api/auth/me', error)

  const me: Me = {
    userId: user.id,
    email: user.email,
    nickname: profile?.nickname ?? null,
    avatarUrl: profile?.image_path
      ? publicImageUrl(PROFILE_IMAGE_BUCKET, profile.image_path)
      : null,
  }

  return ok(me)
}
