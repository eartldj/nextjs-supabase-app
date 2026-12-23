const PLACEHOLDER_TEXT = '이 화면은 준비 중입니다.'

// 빈 화면 골격용 공통 컴포넌트. 실제 화면을 만들 때 이 컴포넌트를 교체한다.
export function PagePlaceholder({ title }: { title: string }) {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground">{PLACEHOLDER_TEXT}</p>
    </section>
  )
}
