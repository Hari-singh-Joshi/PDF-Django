import { PDFDocument, degrees } from 'pdf-lib'
import { parsePageRange } from '@/lib/utils/page-range'

export type RotationAngle = 90 | 180 | 270

export async function rotatePdf(
  file: File,
  angle: RotationAngle,
  rangeStr = 'all',
): Promise<Blob> {
  const bytes = await file.arrayBuffer()
  const doc = await PDFDocument.load(bytes)
  const total = doc.getPageCount()
  const pageNums = parsePageRange(rangeStr === 'all' ? `1-${total}` : rangeStr, total)

  for (const num of pageNums) {
    const page = doc.getPage(num - 1)
    const current = page.getRotation().angle
    page.setRotation(degrees((current + angle) % 360))
  }

  const saved = await doc.save()
  return new Blob([saved], { type: 'application/pdf' })
}
