import { PDFDocument } from 'pdf-lib'

export async function mergePdfs(files: File[]): Promise<Blob> {
  const merged = await PDFDocument.create()

  for (const file of files) {
    const bytes = await file.arrayBuffer()
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false })
    const pages = await merged.copyPages(doc, doc.getPageIndices())
    pages.forEach((p) => merged.addPage(p))
  }

  const out = await merged.save()
  return new Blob([out], { type: 'application/pdf' })
}
