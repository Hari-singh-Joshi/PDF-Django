import type { LucideIcon } from 'lucide-react'
import {
  ArrowDownUp,
  FileImage,
  FileOutput,
  FileText,
  Files,
  FileType2,
  Image,
  Layers2,
  ListOrdered,
  LockKeyhole,
  RotateCw,
  ScanText,
  Scissors,
  Stamp,
  Trash2,
  UnlockKeyhole,
  WandSparkles,
} from 'lucide-react'

export type ToolCategory =
  'Organize' | 'Optimize' | 'Convert' | 'Edit' | 'Security'

export type PdfTool = {
  slug: string
  title: string
  description: string
  icon: LucideIcon
  category: ToolCategory
  beta?: boolean
}

export const categories: ToolCategory[] = [
  'Organize',
  'Optimize',
  'Convert',
  'Edit',
  'Security',
]

export const tools: PdfTool[] = [
  {
    slug: 'merge-pdf',
    title: 'Merge PDF',
    description: 'Combine multiple PDFs into one file.',
    icon: Files,
    category: 'Organize',
  },
  {
    slug: 'split-pdf',
    title: 'Split PDF',
    description: 'Separate pages or extract a range.',
    icon: Scissors,
    category: 'Organize',
  },
  {
    slug: 'remove-pages',
    title: 'Remove pages',
    description: 'Delete pages you no longer need.',
    icon: Trash2,
    category: 'Organize',
  },
  {
    slug: 'extract-pages',
    title: 'Extract pages',
    description: 'Save selected pages as a new PDF.',
    icon: FileOutput,
    category: 'Organize',
  },
  {
    slug: 'organize-pdf',
    title: 'Organize PDF',
    description: 'Reorder, rotate, or remove pages.',
    icon: ArrowDownUp,
    category: 'Organize',
  },
  {
    slug: 'rotate-pdf',
    title: 'Rotate PDF',
    description: 'Turn pages to the right orientation.',
    icon: RotateCw,
    category: 'Organize',
  },
  {
    slug: 'compress-pdf',
    title: 'Compress PDF',
    description: 'Reduce file size while preserving quality.',
    icon: WandSparkles,
    category: 'Optimize',
  },
  {
    slug: 'ocr-pdf',
    title: 'OCR PDF',
    description: 'Make scanned pages searchable.',
    icon: ScanText,
    category: 'Optimize',
  },
  {
    slug: 'jpg-to-pdf',
    title: 'JPG to PDF',
    description: 'Turn images into a shareable PDF.',
    icon: Image,
    category: 'Convert',
  },
  {
    slug: 'pdf-to-jpg',
    title: 'PDF to JPG',
    description: 'Export PDF pages as images.',
    icon: FileImage,
    category: 'Convert',
  },
  {
    slug: 'docx-to-pdf',
    title: 'Word to PDF',
    description: 'Convert a Word document to PDF.',
    icon: FileType2,
    category: 'Convert',
    beta: true,
  },
  {
    slug: 'excel-to-pdf',
    title: 'Excel to PDF',
    description: 'Convert spreadsheets to PDF.',
    icon: Layers2,
    category: 'Convert',
    beta: true,
  },
  {
    slug: 'pdf-to-word',
    title: 'PDF to Word',
    description: 'Extract text into an editable document.',
    icon: FileText,
    category: 'Convert',
    beta: true,
  },
  {
    slug: 'add-page-numbers',
    title: 'Add page numbers',
    description: 'Number pages with a clean, consistent style.',
    icon: ListOrdered,
    category: 'Edit',
  },
  {
    slug: 'add-watermark',
    title: 'Add watermark',
    description: 'Add a text or image watermark.',
    icon: Stamp,
    category: 'Edit',
  },
  {
    slug: 'protect-pdf',
    title: 'Protect PDF',
    description: 'Encrypt a PDF with a password.',
    icon: LockKeyhole,
    category: 'Security',
  },
  {
    slug: 'unlock-pdf',
    title: 'Unlock PDF',
    description: 'Remove a password from your PDF.',
    icon: UnlockKeyhole,
    category: 'Security',
  },
]
