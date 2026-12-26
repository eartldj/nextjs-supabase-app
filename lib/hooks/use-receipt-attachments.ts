'use client'

import { useEffect, useRef, useState } from 'react'

import {
  createReceiptReader,
  type ReceiptReader,
} from '@/lib/ocr/read-receipt-text'
import { pickReceiptFiles } from '@/lib/ocr/validate-receipt-file'
import { parseReceiptAmount } from '@/lib/settlement/parse-receipt-amount'

export type ReceiptStatus = 'reading' | 'done' | 'error'

export type ReceiptItem = {
  id: number
  name: string
  // 화면 미리보기용 blob URL. 서버로 보내지 않는다.
  previewUrl: string
  status: ReceiptStatus
  amount: number | null
}

function patchItem(
  items: readonly ReceiptItem[],
  id: number,
  patch: Partial<ReceiptItem>,
): ReceiptItem[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item))
}

function sumAmounts(items: readonly ReceiptItem[]): number {
  return items.reduce((acc, item) => acc + (item.amount ?? 0), 0)
}

// 이미지 한 장을 읽어 항목에 반영할 값을 만든다. 실패는 원인을 로그로 남기고 직접 입력으로 넘긴다.
async function readReceipt(
  reader: ReceiptReader,
  file: File,
): Promise<Partial<ReceiptItem>> {
  try {
    const amount = parseReceiptAmount(await reader.read(file))
    return { status: 'done', amount }
  } catch (error) {
    console.error('영수증 금액 인식 실패', error)
    return { status: 'error' }
  }
}

function buildItems(files: readonly File[], nextId: { current: number }) {
  return files.map((file): ReceiptItem => ({
    id: nextId.current++,
    name: file.name,
    previewUrl: URL.createObjectURL(file),
    status: 'reading',
    amount: null,
  }))
}

// 목록 상태. 바뀔 때마다 onChange를 부르고, 사라질 때 미리보기 URL을 정리한다.
function useReceiptList(onChange: () => void) {
  const [items, setItems] = useState<ReceiptItem[]>([])
  const itemsRef = useRef<ReceiptItem[]>([])

  const update = (apply: (prev: ReceiptItem[]) => ReceiptItem[]) => {
    itemsRef.current = apply(itemsRef.current)
    setItems(itemsRef.current)
    onChange()
  }

  useEffect(
    () => () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl))
    },
    [],
  )

  return { items, itemsRef, update }
}

// 영수증 첨부 목록. 올리면 브라우저 안에서 금액을 읽고, 장별 금액을 고칠 수 있다.
export function useReceiptAttachments(onChange: () => void) {
  const { items, itemsRef, update } = useReceiptList(onChange)
  const [notice, setNotice] = useState<string | null>(null)
  const [reader] = useState(createReceiptReader)
  const nextId = useRef(0)

  useEffect(() => () => void reader.dispose(), [reader])

  const add = (files: readonly File[]) => {
    const picked = pickReceiptFiles(files, itemsRef.current.length)
    setNotice(picked.notice)
    const created = buildItems(picked.accepted, nextId)
    update((prev) => [...prev, ...created])
    void Promise.all(
      created.map(async (item, index) => {
        const patch = await readReceipt(reader, picked.accepted[index])
        update((prev) => patchItem(prev, item.id, patch))
      }),
    )
  }

  const remove = (id: number) => {
    const target = itemsRef.current.find((item) => item.id === id)
    if (target) URL.revokeObjectURL(target.previewUrl)
    setNotice(null)
    update((prev) => prev.filter((item) => item.id !== id))
  }

  const changeAmount = (id: number, amount: number | null) =>
    update((prev) => patchItem(prev, id, { amount }))

  return { items, notice, sum: sumAmounts(items), add, remove, changeAmount }
}

export type ReceiptAttachments = ReturnType<typeof useReceiptAttachments>
