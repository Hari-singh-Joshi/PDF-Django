'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { stemName } from '@/lib/utils/download'
import { FileText } from 'lucide-react'

async function pdfToText(file: File, onProgress: (p: number, m: string) => void): Promise<Blob> {
  const pdfjsLib = await import('pdfjs-dist')
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
  const bytes = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise
  const total = pdf.numPages
  let text = ''
  for (let i = 1; i <= total; i++) {
    onProgress(Math.round((i / total) * 90) + 5, `Extracting page ${i} of ${total}…`)
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    text += `\n--- Page ${i} ---\n${content.items.map((item) => ('str' in item ? item.str : '')).join(' ')}\n`
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (pdf as any).destroy?.()
  return new Blob([text], { type: 'text/plain' })
}

export default function PdfToWordPage() {
  const [file, setFile] = useState<File | null>(null)
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(5, 'Extracting text…')
      const blob = await pdfToText(file, p)
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}.txt`] }
    })
  }

  return (
    <ToolLayout title="PDF to Word (Beta)" description="Extract text content from a PDF into a plain text file.">
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-300">
        ⚠️ Beta: Only text is extracted. Images and formatting are not preserved. Use OCR for scanned PDFs.
      </div>
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <button type="button" onClick={handle}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <FileText className="size-5" /> Extract Text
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
