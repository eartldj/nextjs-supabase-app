import type { Worker } from 'tesseract.js'

import { RECEIPT_OCR_LANGS } from '@/lib/constants/receipt'

export type ReceiptReader = {
  read: (file: File) => Promise<string>
  dispose: () => Promise<void>
}

// 영수증 이미지를 글자로 바꾼다. 이미지는 브라우저 안에서만 처리한다.
// 워커는 처음 읽을 때 만들고(번들·언어 데이터를 그때 내려받음) 계속 재사용한다.
export function createReceiptReader(): ReceiptReader {
  let workerPromise: Promise<Worker> | null = null

  const getWorker = (): Promise<Worker> => {
    workerPromise ??= import('tesseract.js')
      .then(({ createWorker }) => createWorker([...RECEIPT_OCR_LANGS]))
      .catch((error: unknown) => {
        // 실패한 약속을 남기면 이후 읽기가 계속 실패하므로 다음에 다시 만들게 비운다
        workerPromise = null
        throw error
      })
    return workerPromise
  }

  const read = async (file: File): Promise<string> => {
    const worker = await getWorker()
    const { data } = await worker.recognize(file)
    return data.text
  }

  const dispose = async (): Promise<void> => {
    const pending = workerPromise
    workerPromise = null
    if (!pending) return
    try {
      await (await pending).terminate()
    } catch (error) {
      console.error('영수증 OCR 워커 종료 실패', error)
    }
  }

  return { read, dispose }
}
