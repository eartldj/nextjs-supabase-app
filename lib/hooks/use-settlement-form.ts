'use client'

import { useState, type FormEvent } from 'react'

import { useReceiptAttachments } from '@/lib/hooks/use-receipt-attachments'
import {
  useSettlementDraft,
  type SettlementCandidate,
} from '@/lib/hooks/use-settlement-draft'
import {
  checkSettlementForm,
  type SettlementFormCheck,
} from '@/lib/validation/settlement'

export type SettlementFields = {
  title: string
  bank: string
  accountNumber: string
  holder: string
}

const EMPTY_FIELDS: SettlementFields = {
  title: '',
  bank: '',
  accountNumber: '',
  holder: '',
}

const EMPTY_CHECK: SettlementFormCheck = {
  errors: {},
  accountError: null,
  isValid: false,
}

// 영수증 첨부와 금액 계산을 묶는다. 영수증이 있으면 그 금액 합계가 총액이 된다.
function useSettlementAmounts(
  candidates: SettlementCandidate[],
  onChange: () => void,
) {
  const receipts = useReceiptAttachments(onChange)
  const receiptTotal = receipts.items.length > 0 ? receipts.sum : null
  const draft = useSettlementDraft(candidates, onChange, receiptTotal)
  return { receipts, draft }
}

// 정산 만들기 폼 상태. 금액 계산은 draft가, 검사는 checkSettlementForm이 맡는다.
export function useSettlementForm(candidates: SettlementCandidate[]) {
  const [fields, setFields] = useState<SettlementFields>(EMPTY_FIELDS)
  const [check, setCheck] = useState(EMPTY_CHECK)
  const resetValidity = () => setCheck((prev) => ({ ...prev, isValid: false }))
  const { receipts, draft } = useSettlementAmounts(candidates, resetValidity)

  const changeField = (key: keyof SettlementFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }))
    resetValidity()
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draftInput = {
      title: fields.title,
      total: draft.total,
      targets: draft.targets,
    }
    setCheck(checkSettlementForm(draftInput, fields))
  }

  return {
    fields,
    changeField,
    draft,
    receipts,
    errors: check.errors,
    accountError: check.accountError,
    isValid: check.isValid,
    submit,
  }
}

export type SettlementFormState = ReturnType<typeof useSettlementForm>
