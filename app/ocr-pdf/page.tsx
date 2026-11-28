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
import { ScanText } from 'lucide-react'

const LANGS = [
  { value: 'eng', label: 'English' },
  { value: 'fra', label: 'French' },
  { value: 'deu', label: 'German' },
  { value: 'spa', label: 'Spanish' },
  { value: 'hin', label: 'Hindi' },
]

export default function OcrPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [lang, setLang] = useState('eng')
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(5, 'Loading PDF renderer…')
      const pdfjsLib = await import('pdfjs-dist')
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()
      const bytes = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise
      const total = pdf.numPages
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker(lang, 1, { logger: () => {} })
      let fullText = ''
      for (let i = 1; i <= total; i++) {
        p(Math.round((i / total) * 85) + 5, `OCR page ${i} of ${total}…`)
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale: 2 })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext('2d')
        if (!ctx) continue
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await page.render({ canvasContext: ctx as any, canvas, viewport } as any).promise
        const { data } = await worker.recognize(canvas.toDataURL('image/png'))
        fullText += `\n--- Page ${i} ---\n${data.text}\n`
        page.cleanup()
        canvas.width = 0; canvas.height = 0
      }
      await worker.terminate()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (pdf as any).destroy?.()
      p(100, 'Done!')
      return { blobs: [new Blob([fullText], { type: 'text/plain' })], filenames: [`${stemName(file)}_ocr.txt`] }
    })
  }

  return (
    <ToolLayout title="OCR PDF" description="Extract text from scanned PDFs using optical character recognition.">
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-300">
        ⚠️ OCR can be slow on large files. Everything runs in your browser.
      </div>
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <div className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Language</label>
                <select value={lang} onChange={(e) => setLang(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {LANGS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </div>
              <button type="button" onClick={handle}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <ScanText className="size-5" /> Run OCR
              </button>
            </div>
          )}
        </>
      )}
      {state.status === 'processing' && <ProgressCard progress={state.progress} message={state.message} />}
      {state.status === 'error' && <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4"><p className="text-sm text-destructive">{state.message}</p><button type="button" onClick={handleReset} className="mt-3 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted">Try again</button></div>}
      {state.status === 'done' && <ResultCard blobs={state.blobs} filenames={state.filenames} onReset={handleReset} />}
    </ToolLayout>
  )
}
