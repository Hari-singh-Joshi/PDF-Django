'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { pdfToImages } from '@/lib/pdf/pdf-to-images'
import { stemName } from '@/lib/utils/download'
import { FileImage } from 'lucide-react'

export default function PdfToJpgPage() {
  const [file, setFile] = useState<File | null>(null)
  const [scale, setScale] = useState(2)
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(5, 'Rendering pages…')
      const blobs = await pdfToImages(file, {
        scale, format: 'jpeg', quality: 0.92,
        onProgress: (cur, total) => p(Math.round((cur / total) * 90) + 5, `Page ${cur} of ${total}…`),
      })
      p(100, 'Done!')
      const stem = stemName(file)
      return { blobs, filenames: blobs.map((_, i) => `${stem}_page${i + 1}.jpg`) }
    })
  }

  return (
    <ToolLayout title="PDF to JPG" description="Export each PDF page as a high-quality JPEG image.">
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <div className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5">
              <div>
                <label className="mb-2 block text-sm font-medium">Quality scale: {scale}×</label>
                <input type="range" min={1} max={4} step={0.5} value={scale} onChange={(e) => setScale(parseFloat(e.target.value))} className="w-full accent-primary" />
                <div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>Smaller file</span><span>Higher quality</span></div>
              </div>
              <button type="button" onClick={handle}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <FileImage className="size-5" /> Convert to JPG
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
