// 관리 동작의 결과 안내
export function ActionNotice({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {message}
    </p>
  )
}
