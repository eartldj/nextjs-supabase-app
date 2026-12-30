import Link from 'next/link'

import { PagedList } from '@/components/home/paged-list'
import { Card, CardContent } from '@/components/ui/card'
import { HOME_MESSAGES } from '@/lib/constants/home-messages'
import { buildEventPath, buildEventTabPath } from '@/lib/constants/routes'
import { EVENT_TAB_KEYS } from '@/lib/constants/event-tabs'
import type { HomeTodo } from '@/lib/data/repository'
import { formatKoreanDateTime } from '@/lib/format-datetime'
import { formatWon } from '@/lib/format-money'

const TODO_CARD_CLASS =
  'flex flex-col gap-1 rounded-md border p-3 hover:bg-accent'

function RespondTodo({
  todo,
}: {
  todo: Extract<HomeTodo, { kind: 'respond' }>
}) {
  return (
    <Link href={buildEventPath(todo.eventId)} className={TODO_CARD_CLASS}>
      <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
        {HOME_MESSAGES.TODO_RESPOND}
      </span>
      <span className="font-medium">{todo.eventTitle}</span>
      <span className="text-sm text-muted-foreground">
        {formatKoreanDateTime(todo.startsAt)}
      </span>
    </Link>
  )
}

function RemitTodo({ todo }: { todo: Extract<HomeTodo, { kind: 'remit' }> }) {
  return (
    <Link
      href={buildEventTabPath(todo.eventId, EVENT_TAB_KEYS.SETTLEMENT)}
      className={TODO_CARD_CLASS}
    >
      <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
        {HOME_MESSAGES.TODO_REMIT}
      </span>
      <span className="font-medium">{todo.settlementTitle}</span>
      <span className="text-sm text-muted-foreground">
        {formatWon(todo.amount)}
      </span>
    </Link>
  )
}

// 할 일 카드를 누르면 해당 화면으로 바로 이동한다.
function TodoItem({ todo }: { todo: HomeTodo }) {
  if (todo.kind === 'respond') {
    return <RespondTodo todo={todo} />
  }
  return <RemitTodo todo={todo} />
}

export function TodoSection({ todos }: { todos: HomeTodo[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">{HOME_MESSAGES.TODO_TITLE}</h2>
      {todos.length === 0 ? (
        <Card>
          <CardContent className="p-4 text-sm text-muted-foreground">
            {HOME_MESSAGES.TODO_EMPTY}
          </CardContent>
        </Card>
      ) : (
        <PagedList
          label={HOME_MESSAGES.TODO_TITLE}
          items={todos.map((todo) => (
            <li key={todoKey(todo)}>
              <TodoItem todo={todo} />
            </li>
          ))}
        />
      )}
    </section>
  )
}

function todoKey(todo: HomeTodo): string {
  return todo.kind === 'respond'
    ? `respond-${todo.eventId}`
    : `remit-${todo.settlementId}`
}
