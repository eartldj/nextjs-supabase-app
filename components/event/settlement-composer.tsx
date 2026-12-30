'use client'

import { useState } from 'react'

import { SettlementForm } from '@/components/event/settlement-form'
import { Button } from '@/components/ui/button'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import type { SettlementFormOptions } from '@/lib/hooks/use-settlement-form'

// 정산 만들기와 수정. initial이 있으면 수정이다. 닫힌 상태에서는 버튼만 보인다.
export function SettlementComposer(
  props: Omit<SettlementFormOptions, 'onDone'>,
) {
  const [isOpen, setIsOpen] = useState(false)
  if (!isOpen) {
    return (
      <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
        {props.initial
          ? EVENT_MESSAGES.SETTLEMENT_EDIT
          : EVENT_MESSAGES.SETTLEMENT_CREATE}
      </Button>
    )
  }
  return <SettlementForm {...props} onDone={() => setIsOpen(false)} />
}
