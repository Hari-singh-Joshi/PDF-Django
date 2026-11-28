import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib'

export type PageNumberOptions = {
  position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center'
  startFrom: number
  fontSize: number
  prefix: string
  suffix: string
}

const defaultOpts: PageNumberOptions = {
  position: 'bottom-center',
  startFrom: 1,
  fontSize: 11,
  prefix: '',
  suffix: '',
}

export async function addPageNumbers(
  file: File,
  opts: Partial<PageNumberOptions> = {},
): Promise<Blob> {
  const options = { ...defaultOpts, ...opts }
  const bytes = await file.arrayBuffer()
  const doc = await PDFDocument.load(bytes)
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const pages = doc.getPages()

  pages.forEach((page, i) => {
    const { width, height } = page.getSize()
    const label = `${options.prefix}${i + options.startFrom}${options.suffix}`
    const textWidth = font.widthOfTextAtSize(label, options.fontSize)
    const margin = 24

    let x: number
    let y: number

    switch (options.position) {
      case 'bottom-left':
        x = margin
        y = margin
        break
      case 'bottom-right':
        x = width - textWidth - margin
        y = margin
        break
      case 'top-center':
        x = (width - textWidth) / 2
        y = height - margin - options.fontSize
        break
      default: // bottom-center
        x = (width - textWidth) / 2
        y = margin
    }

    page.drawText(label, {
      x,
      y,
      size: options.fontSize,
      font,
      color: rgb(0.3, 0.3, 0.3),
      rotate: degrees(0),
    })
  })

  const saved = await doc.save()
  return new Blob([saved], { type: 'application/pdf' })
}
