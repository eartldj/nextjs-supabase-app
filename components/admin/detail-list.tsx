export type DetailItem = { label: string; value: string }

// 상세 창의 항목 목록. 이벤트와 사용자 상세가 같은 모양을 쓴다.
export function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="grid gap-2 text-sm">
      {items.map((item) => (
        <div key={item.label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="text-right">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
