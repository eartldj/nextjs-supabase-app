'use client'

import { useState, type FormEvent } from 'react'

import {
  useSettlementDraft,
  type SettlementCandidate,
} from '@/lib/hooks/use-settlement-draft'
import {
  checkSettlementForm,
  type SettlementDraftErrors,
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

// 정산 만들기 폼 상태. 금액 계산은 draft가, 검사는 checkSettlementForm이 맡는다.
export function useSettlementForm(candidates: SettlementCandidate[]) {
  const [fields, setFields] = useState<SettlementFields>(EMPTY_FIELDS)
  const [errors, setErrors] = useState<SettlementDraftErrors>({})
  const [accountError, setAccountError] = useState<string | null>(null)
  const [isValid, setIsValid] = useState(false)
  const resetValidity = () => setIsValid(false)
  const draft = useSettlementDraft(candidates, resetValidity)

  const changeField = (key: keyof SettlementFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }))
    resetValidity()
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const check = checkSettlementForm(
      { title: fields.title, total: draft.total, targets: draft.targets },
      fields,
    )
    setErrors(check.errors)
    setAccountError(check.accountError)
    setIsValid(check.isValid)
  }

  return { fields, changeField, draft, errors, accountError, isValid, submit }
}

export type SettlementFormState = ReturnType<typeof useSettlementForm>
