'use client'

import { Camera, Image as ImageIcon, X } from 'lucide-react'
import Image from 'next/image'
import { useRef, type ChangeEvent, type ReactNode, type RefObject } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EVENT_MESSAGES } from '@/lib/constants/event-messages'
import { RECEIPT_ACCEPTED_TYPES } from '@/lib/constants/receipt'
import { formatWon } from '@/lib/format-money'
import type {
  ReceiptAttachments,
  ReceiptItem,
} from '@/lib/hooks/use-receipt-attachments'

const PREVIEW_SIZE = 48
const ACCEPT = RECEIPT_ACCEPTED_TYPES.join(',')

type PickHandler = (files: File[]) => void

// 같은 사진을 다시 고를 수 있도록 선택 후 값을 비운다.
function handleFiles(
  event: ChangeEvent<HTMLInputElement>,
  onPick: PickHandler,
) {
  onPick(Array.from(event.target.files ?? []))
  event.target.value = ''
}

type FileOptions = { capture?: 'environment'; multiple?: boolean }

function HiddenFileInput({
  inputRef,
  onPick,
  capture,
  multiple,
}: FileOptions & {
  inputRef: RefObject<HTMLInputElement | null>
  onPick: PickHandler
}) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPT}
      capture={capture}
      multiple={multiple}
      hidden
      onChange={(event) => handleFiles(event, onPick)}
    />
  )
}

// 버튼을 누르면 숨겨 둔 파일 선택창을 연다. capture가 있으면 카메라를 바로 연다.
function PickerButton({
  label,
  icon,
  onPick,
  options,
}: {
  label: string
  icon: ReactNode
  onPick: PickHandler
  options?: FileOptions
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="flex-1"
        onClick={() => inputRef.current?.click()}
      >
        {icon}
        {label}
      </Button>
      <HiddenFileInput inputRef={inputRef} onPick={onPick} {...options} />
    </>
  )
}

function PickerButtons({ onPick }: { onPick: PickHandler }) {
  return (
    <div className="flex gap-2">
      <PickerButton
        label={EVENT_MESSAGES.RECEIPT_TAKE_PHOTO}
        icon={<Camera aria-hidden />}
        onPick={onPick}
        options={{ capture: 'environment' }}
      />
      <PickerButton
        label={EVENT_MESSAGES.RECEIPT_PICK_IMAGE}
        icon={<ImageIcon aria-hidden />}
        onPick={onPick}
        options={{ multiple: true }}
      />
    </div>
  )
}

function StatusText({ status }: { status: ReceiptItem['status'] }) {
  if (status === 'reading') {
    return (
      <span role="status" className="text-xs text-muted-foreground">
        {EVENT_MESSAGES.RECEIPT_READING}
      </span>
    )
  }
  if (status === 'error') {
    return (
      <span role="alert" className="text-xs text-red-500">
        {EVENT_MESSAGES.RECEIPT_READ_FAILED}
      </span>
    )
  }
  return null
}

function AmountInput({
  item,
  onAmount,
}: {
  item: ReceiptItem
  onAmount: (amount: number | null) => void
}) {
  return (
    <Input
      type="number"
      min={0}
      aria-label={`${item.name} ${EVENT_MESSAGES.RECEIPT_AMOUNT_LABEL}`}
      value={item.amount ?? ''}
      onChange={(event) =>
        onAmount(event.target.value === '' ? null : Number(event.target.value))
      }
      className="h-10"
    />
  )
}

function RemoveButton({ onRemove }: { onRemove: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={EVENT_MESSAGES.RECEIPT_REMOVE}
      onClick={onRemove}
    >
      <X aria-hidden />
    </Button>
  )
}

function ReceiptRow({
  item,
  onAmount,
  onRemove,
}: {
  item: ReceiptItem
  onAmount: (amount: number | null) => void
  onRemove: () => void
}) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-muted/50 p-2">
      <Image
        src={item.previewUrl}
        alt=""
        width={PREVIEW_SIZE}
        height={PREVIEW_SIZE}
        unoptimized
        className="size-12 shrink-0 rounded-lg object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <AmountInput item={item} onAmount={onAmount} />
        <StatusText status={item.status} />
      </div>
      <RemoveButton onRemove={onRemove} />
    </li>
  )
}

function ReceiptList({ receipts }: { receipts: ReceiptAttachments }) {
  return (
    <>
      <ul className="flex flex-col gap-2">
        {receipts.items.map((item) => (
          <ReceiptRow
            key={item.id}
            item={item}
            onAmount={(amount) => receipts.changeAmount(item.id, amount)}
            onRemove={() => receipts.remove(item.id)}
          />
        ))}
      </ul>
      {receipts.items.length > 0 && (
        <p className="text-sm font-medium">
          {EVENT_MESSAGES.RECEIPT_SUM} {formatWon(receipts.sum)}
        </p>
      )}
    </>
  )
}

// 영수증 사진·캡처를 올리면 금액을 읽어 합산한다. 이미지는 기기 밖으로 보내지 않는다.
export function ReceiptAttachSection({
  receipts,
}: {
  receipts: ReceiptAttachments
}) {
  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm font-semibold">{EVENT_MESSAGES.RECEIPT_TITLE}</p>
      <p className="text-xs text-muted-foreground">
        {EVENT_MESSAGES.RECEIPT_HELP}
      </p>
      <PickerButtons onPick={receipts.add} />
      {receipts.notice && (
        <p role="alert" className="text-sm text-red-500">
          {receipts.notice}
        </p>
      )}
      <ReceiptList receipts={receipts} />
    </section>
  )
}
