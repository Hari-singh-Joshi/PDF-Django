'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdfs } from '@/lib/utils/file-validation'
import { mergePdfs } from '@/lib/pdf/merge'
import { stemName } from '@/lib/utils/download'
import { Files } from 'lucide-react'

export default function MergePdfPage() {
  const [files, setFiles] = useState<File[]>([])
  const { state, start, reset } = useProcessing()

  function addFiles(incoming: File[]) {
    setFiles((prev) => [...prev, ...incoming])
  }

  async function handleMerge() {
    try { await validatePdfs(files) } catch (e) { alert(e instanceof Error ? e.message : 'Validation failed'); return }
    await start(async (onProgress) => {
      onProgress(10, 'Loading files…')
      const blob = await mergePdfs(files)
      onProgress(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(files[0])}_merged.pdf`] }
    })
  }

  function handleReset() { setFiles([]); reset() }

  return (
    <ToolLayout title="Merge PDF" description="Combine multiple PDF files into one document.">
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple onFilesSelected={addFiles} />
          <FileList files={files} onRemove={(i) => setFiles((p) => p.filter((_, idx) => idx !== i))} />
          {files.length >= 2 && (
            <button
              type="button"
              onClick={handleMerge}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Files className="size-5" />
              Merge {files.length} PDFs
            </button>
          )}
          {files.length === 1 && (
            <p className="mt-4 text-center text-sm text-muted-foreground">Add at least one more PDF to merge.</p>
          )}
        </>
      )}
      {state.status === 'processing' && <ProgressCard progress={state.progress} message={state.message} />}
      {state.status === 'error' && (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm text-destructive">{state.message}</p>
          <button type="button" onClick={handleReset} className="mt-3 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted">Try again</button>
        </div>
      )}
      {state.status === 'done' && <ResultCard blobs={state.blobs} filenames={state.filenames} onReset={handleReset} />}
    </ToolLayout>
  )
}
