import { PDFDocument } from 'pdf-lib'

export type CompressLevel = 'lossless'

export async function compressPdf(file: File): Promise<Blob> {
  const bytes = await file.arrayBuffer()
  const doc = await PDFDocument.load(bytes, { updateMetadata: false })

  // Strip metadata to reduce size
  doc.setTitle('')
  doc.setAuthor('')
  doc.setSubject('')
  doc.setKeywords([])
  doc.setProducer('')
  doc.setCreator('')

  const saved = await doc.save({ useObjectStreams: true })
  const result = new Blob([saved], { type: 'application/pdf' })

  // If output is larger, return original
  if (result.size >= file.size) {
    return new Blob([bytes], { type: 'application/pdf' })
  }

  return result
}
