'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validateImages } from '@/lib/utils/file-validation'
import { imagesToPdf } from '@/lib/pdf/images-to-pdf'
import { Image } from 'lucide-react'

export default function JpgToPdfPage() {
  const [files, setFiles] = useState<File[]>([])
  const { state, start, reset } = useProcessing()
  function handleReset() { setFiles([]); reset() }

  async function handle() {
    try { await validateImages(files) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(20, 'Converting images…')
      const blob = await imagesToPdf(files)
      p(100, 'Done!')
      return { blobs: [blob], filenames: ['images.pdf'] }
    })
  }

  return (
    <ToolLayout title="JPG / PNG to PDF" description="Convert one or more images into a single PDF.">
      {state.status === 'idle' && (
        <>
          <FileDropzone accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple onFilesSelected={(f) => setFiles((p) => [...p, ...f])} />
          <FileList files={files} onRemove={(i) => setFiles((p) => p.filter((_, idx) => idx !== i))} />
          {files.length > 0 && (
            <button type="button" onClick={handle}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Image className="size-5" /> Convert to PDF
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
