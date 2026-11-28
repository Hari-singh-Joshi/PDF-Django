import { PDFDocument } from 'pdf-lib'
import { parsePageRange } from '@/lib/utils/page-range'

export async function splitPdfByRange(
  file: File,
  rangeStr: string,
): Promise<Blob> {
  const bytes = await file.arrayBuffer()
  const src = await PDFDocument.load(bytes)
  const total = src.getPageCount()
  const pages = parsePageRange(rangeStr, total)
  if (!pages.length) throw new Error('No valid pages in range.')

  const out = await PDFDocument.create()
  const copied = await out.copyPages(src, pages.map((p) => p - 1))
  copied.forEach((p) => out.addPage(p))
  const saved = await out.save()
  return new Blob([saved], { type: 'application/pdf' })
}

/** Split into chunks of N pages each, returns array of Blobs */
export async function splitPdfEveryN(
  file: File,
  n: number,
): Promise<Blob[]> {
  const bytes = await file.arrayBuffer()
  const src = await PDFDocument.load(bytes)
  const total = src.getPageCount()
  const blobs: Blob[] = []

  for (let start = 0; start < total; start += n) {
    const indices = Array.from(
      { length: Math.min(n, total - start) },
      (_, i) => start + i,
    )
    const out = await PDFDocument.create()
    const copied = await out.copyPages(src, indices)
    copied.forEach((p) => out.addPage(p))
    const saved = await out.save()
    blobs.push(new Blob([saved], { type: 'application/pdf' }))
  }

  return blobs
}
