// 이미지 컬럼에 외부 주소가 들어 있으면 보는 사람의 IP가 그 서버에 노출되므로 저장소 주소만 통과시킨다
const PUBLIC_OBJECT_PATH = '/storage/v1/object/public/'

export function toStorageImageUrl(url: string | null): string | null {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!url || !baseUrl || !URL.canParse(url)) return null
  // href는 '..' 경로를 정리한 값이라 접두사 검사를 우회할 수 없다
  const { href } = new URL(url)
  return href.startsWith(new URL(PUBLIC_OBJECT_PATH, baseUrl).href)
    ? href
    : null
}
