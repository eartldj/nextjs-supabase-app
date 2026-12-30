'use client'

import { useState, useTransition, type FormEvent } from 'react'

import { saveSettlementAction } from '@/app/(main)/(app)/events/settlement-actions'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { useReceiptAttachments } from '@/lib/hooks/use-receipt-attachments'
import {
  useSettlementDraft,
  type SettlementCandidate,
  type SettlementDraftInitial,
} from '@/lib/hooks/use-settlement-draft'
import {
  checkSettlementForm,
  type SettlementFormCheck,
  type SettlementInput,
} from '@/lib/validation/settlement'

export type SettlementFields = {
  title: string
  bank: string
  accountNumber: string
  holder: string
}

export type SettlementInitial = SettlementDraftInitial &
  SettlementFields & { settlementId: string }

export type SettlementFormOptions = {
  eventId: string
  candidates: SettlementCandidate[]
  initial?: SettlementInitial
  onDone: () => void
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
  { candidates, initial }: SettlementFormOptions,
  onChange: () => void,
) {
  const receipts = useReceiptAttachments(onChange)
  const receiptTotal = receipts.items.length > 0 ? receipts.sum : null
  const draft = useSettlementDraft(candidates, onChange, receiptTotal, initial)
  return { receipts, draft }
}

// 서버 저장 상태. pending 동안 버튼을 막아 중복 생성을 방지한다.
function useSettlementSave({
  eventId,
  initial,
  onDone,
}: SettlementFormOptions) {
  const [isSaving, startTransition] = useTransition()
  const [saveError, setSaveError] = useState<string | null>(null)

  const save = (input: SettlementInput) =>
    startTransition(async () => {
      try {
        const id = initial?.settlementId ?? null
        const { message } = await saveSettlementAction(eventId, id, input)
        setSaveError(message)
        if (!message) onDone()
      } catch (error) {
        console.error('정산 저장 요청 실패', error)
        setSaveError(EVENT_MESSAGES.SETTLEMENT_SAVE_FAILED)
      }
    })

  return { isSaving, saveError, setSaveError, save }
}

function toInput(
  { title, bank, accountNumber, holder }: SettlementFields,
  { total, targets }: { total: number; targets: SettlementInput['targets'] },
): SettlementInput {
  return { title, bank, accountNumber, holder, total, targets }
}

function useSettlementFields(
  initial: SettlementInitial | undefined,
  onChange: () => void,
) {
  const [fields, setFields] = useState<SettlementFields>(
    initial ?? EMPTY_FIELDS,
  )
  const changeField = (key: keyof SettlementFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }))
    onChange()
  }
  return { fields, changeField }
}

// 검사를 통과한 입력만 저장한다
function checkAndSave(
  input: SettlementInput,
  save: (input: SettlementInput) => void,
): SettlementFormCheck {
  const result = checkSettlementForm(input, input)
  if (result.isValid) save(input)
  return result
}

// 정산 만들기·수정 폼 상태. 금액 계산은 draft가, 검사는 checkSettlementForm이 맡는다.
export function useSettlementForm(options: SettlementFormOptions) {
  const [check, setCheck] = useState(EMPTY_CHECK)
  const saving = useSettlementSave(options)
  const resetCheck = () => {
    setCheck(EMPTY_CHECK)
    saving.setSaveError(null)
  }
  const { receipts, draft } = useSettlementAmounts(options, resetCheck)
  const { fields, changeField } = useSettlementFields(
    options.initial,
    resetCheck,
  )

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = checkAndSave(toInput(fields, draft), saving.save)
    setCheck(result)
  }

  return {
    fields,
    changeField,
    draft,
    receipts,
    errors: check.errors,
    accountError: check.accountError,
    saveError: saving.saveError,
    isSaving: saving.isSaving,
    submit,
  }
}

export type SettlementFormState = ReturnType<typeof useSettlementForm>
