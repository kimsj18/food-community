/**
 * Supabase 접속 정보. 서버에서만 읽는다.
 *
 * `NEXT_PUBLIC_` 을 붙이지 않는 이유: 브라우저는 Supabase 를 직접 부르지 않는다
 * (CLAUDE.md "데이터 접근 = Next.js BFF"). 값을 클라이언트 번들에 실을 이유가 없다.
 *
 * 모듈 최상위가 아니라 함수로 읽는다. 최상위에서 검증하면 env 없이 도는 빌드나
 * Storybook 이 import 만으로 터진다.
 */

function required(name: string): string {
  const value = process.env[name]

  if (!value) {
    throw new Error(`환경변수 ${name} 가 없다. .env.example 을 보고 .env.local 을 채운다.`)
  }

  return value
}

export function supabaseUrl(): string {
  return required('SUPABASE_URL')
}

/**
 * publishable key. RLS 가 적용되는 키라서 BFF 가 사용자 세션을 그대로 대리한다.
 * secret(service_role) 키는 RLS 를 통째로 우회하므로 이 프로젝트에서는 쓰지 않는다.
 */
export function supabasePublishableKey(): string {
  return required('SUPABASE_PUBLISHABLE_KEY')
}

/**
 * Storage 공개 오브젝트의 베이스 URL.
 * `https://<project-ref>.supabase.co/storage/v1/object/public` 형태다.
 *
 * DB 에는 파일 경로(`<user-id>/<uuid>.jpg`)만 저장하고, 그 앞에 붙일 주소는 여기서 온다.
 * 경로에 호스트를 같이 저장해 두면 프로젝트를 옮기거나 CDN 을 앞에 세울 때 저장된
 * 행을 전부 고쳐야 한다.
 */
export function supabaseStorageUrl(): string {
  return required('SUPABASE_STORAGE_URL').replace(/\/+$/, '')
}
