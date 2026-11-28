import { PDFDocument } from 'pdf-lib'

export async function imagesToPdf(files: File[]): Promise<Blob> {
  const doc = await PDFDocument.create()

  for (const file of files) {
    const bytes = await file.arrayBuffer()
    const mime = file.type.toLowerCase()

    let image
    if (mime === 'image/png') {
      image = await doc.embedPng(bytes)
    } else {
      // jpeg / webp fallback to jpeg embed
      image = await doc.embedJpg(bytes)
    }

    const page = doc.addPage([image.width, image.height])
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height })
  }

  const saved = await doc.save()
  return new Blob([saved], { type: 'application/pdf' })
}
