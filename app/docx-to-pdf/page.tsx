'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { stemName } from '@/lib/utils/download'
import { FileType2 } from 'lucide-react'

async function docxToPdf(file: File): Promise<Blob> {
  const mammoth = await import('mammoth')
  const { jsPDF } = await import('jspdf')
  const arrayBuffer = await file.arrayBuffer()
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer })
  const text = html.replace(/<[^>]+>/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 40
  const pageWidth = doc.internal.pageSize.getWidth() - margin * 2
  const lineHeight = 14
  doc.setFontSize(11)
  const lines = doc.splitTextToSize(text, pageWidth) as string[]
  let y = margin
  for (const line of lines) {
    if (y + lineHeight > doc.internal.pageSize.getHeight() - margin) { doc.addPage(); y = margin }
    doc.text(line, margin, y)
    y += lineHeight
  }
  return new Blob([doc.output('arraybuffer')], { type: 'application/pdf' })
}

export default function DocxToPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file) return
    await start(async (p) => {
      p(20, 'Converting Word document…')
      const blob = await docxToPdf(file)
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}.pdf`] }
    })
  }

  return (
    <ToolLayout title="Word to PDF (Beta)" description="Convert a .docx Word document to PDF. Text content only.">
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-300">
        ⚠️ Beta: Complex formatting, images, and tables may not render perfectly.
      </div>
      {state.status === 'idle' && (
        <>
          <FileDropzone accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <button type="button" onClick={handle}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <FileType2 className="size-5" /> Convert to PDF
            </button>
          )}
        </>
      )}
      {state.status === 'processing' && <ProgressCard progress={state.progress} message={state.message} />}
      {state.status === 'error' && <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4"><p className="text-sm text-destructive">{state.message}</p><button type="button" onClick={handleReset} className="mt-3 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted">Try again</button></div>}
      {state.status === 'done' && <ResultCard blobs={state.blobs} filenames={state.filenames} onReset={handleReset} />}
    </ToolLayout>
  )
}
