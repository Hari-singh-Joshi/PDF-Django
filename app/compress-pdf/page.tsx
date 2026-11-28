'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { compressPdf } from '@/lib/pdf/compress'
import { stemName } from '@/lib/utils/download'
import { WandSparkles } from 'lucide-react'

export default function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [resultSize, setResultSize] = useState<number | null>(null)
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); setResultSize(null); reset() }

  async function handle() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(20, 'Compressing…')
      const blob = await compressPdf(file)
      setResultSize(blob.size)
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}_compressed.pdf`] }
    })
  }

  const savings = file && resultSize !== null ? Math.round((1 - resultSize / file.size) * 100) : null

  return (
    <ToolLayout title="Compress PDF" description="Reduce PDF file size with lossless optimisation.">
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <div className="mt-6 rounded-2xl border border-border bg-card p-5">
              <p className="mb-4 text-sm text-muted-foreground">Original: <strong className="text-foreground">{(file.size / 1024).toFixed(0)} KB</strong></p>
              <button type="button" onClick={handle}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <WandSparkles className="size-5" /> Compress PDF
              </button>
            </div>
          )}
        </>
      )}
      {state.status === 'processing' && <ProgressCard progress={state.progress} message={state.message} />}
      {state.status === 'error' && <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4"><p className="text-sm text-destructive">{state.message}</p><button type="button" onClick={handleReset} className="mt-3 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted">Try again</button></div>}
      {state.status === 'done' && (
        <>
          {savings !== null && (
            <div className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${savings > 0 ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800/40 dark:bg-green-950/20 dark:text-green-400' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-400'}`}>
              {savings > 0 ? `✓ Reduced by ${savings}% → ${(resultSize! / 1024).toFixed(0)} KB` : 'File was already optimal — original returned.'}
            </div>
          )}
          <ResultCard blobs={state.blobs} filenames={state.filenames} onReset={handleReset} />
        </>
      )}
    </ToolLayout>
  )
}
