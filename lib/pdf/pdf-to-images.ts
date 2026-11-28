'use client'

export type PdfToImagesOptions = {
  scale?: number
  format?: 'jpeg' | 'png'
  quality?: number
  onProgress?: (current: number, total: number) => void
}

export async function pdfToImages(
  file: File,
  opts: PdfToImagesOptions = {},
): Promise<Blob[]> {
  const { scale = 2, format = 'jpeg', quality = 0.92, onProgress } = opts

  const pdfjsLib = await import('pdfjs-dist')
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString()

  const bytes = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise
  const total = pdf.numPages
  const blobs: Blob[] = []

  for (let i = 1; i <= total; i++) {
    const page = await pdf.getPage(i)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await page.render({ canvasContext: ctx as any, canvas, viewport } as any).promise

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Canvas toBlob failed'))),
        `image/${format}`,
        quality,
      )
    })

    blobs.push(blob)
    onProgress?.(i, total)

    // Free memory
    page.cleanup()
    canvas.width = 0
    canvas.height = 0
  }

  // pdf.destroy is not in all type versions
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (pdf as any).destroy?.() 
  return blobs
}
