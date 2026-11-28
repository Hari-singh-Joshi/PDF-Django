import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib'

export type WatermarkOptions = {
  text: string
  opacity: number
  rotation: number
  fontSize: number
  color: { r: number; g: number; b: number }
}

const defaultOpts: WatermarkOptions = {
  text: 'CONFIDENTIAL',
  opacity: 0.25,
  rotation: 45,
  fontSize: 48,
  color: { r: 0.5, g: 0.5, b: 0.5 },
}

export async function addWatermark(
  file: File,
  opts: Partial<WatermarkOptions> = {},
): Promise<Blob> {
  const options = { ...defaultOpts, ...opts }
  const bytes = await file.arrayBuffer()
  const doc = await PDFDocument.load(bytes)
  const font = await doc.embedFont(StandardFonts.HelveticaBold)
  const pages = doc.getPages()

  pages.forEach((page) => {
    const { width, height } = page.getSize()
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize)

    page.drawText(options.text, {
      x: (width - textWidth) / 2,
      y: (height - options.fontSize) / 2,
      size: options.fontSize,
      font,
      color: rgb(options.color.r, options.color.g, options.color.b),
      opacity: options.opacity,
      rotate: degrees(options.rotation),
    })
  })

  const saved = await doc.save()
  return new Blob([saved], { type: 'application/pdf' })
}
