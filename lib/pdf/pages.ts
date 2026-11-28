import { PDFDocument } from 'pdf-lib'
import { parsePageRange } from '@/lib/utils/page-range'

/** Remove specified pages, return PDF with remaining pages */
export async function removePages(
  file: File,
  rangeStr: string,
): Promise<Blob> {
  const bytes = await file.arrayBuffer()
  const src = await PDFDocument.load(bytes)
  const total = src.getPageCount()
  const toRemove = new Set(parsePageRange(rangeStr, total))
  const keep = Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => !toRemove.has(p),
  )
  if (!keep.length) throw new Error('Cannot remove all pages.')

  const out = await PDFDocument.create()
  const copied = await out.copyPages(src, keep.map((p) => p - 1))
  copied.forEach((p) => out.addPage(p))
  const saved = await out.save()
  return new Blob([saved], { type: 'application/pdf' })
}

/** Extract specified pages into a new PDF */
export async function extractPages(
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
