'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { rotatePdf, type RotationAngle } from '@/lib/pdf/rotate'
import { stemName } from '@/lib/utils/download'
import { RotateCw } from 'lucide-react'

const btn = 'flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function RotatePdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [angle, setAngle] = useState<RotationAngle>(90)
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(20, 'Rotating…')
      const blob = await rotatePdf(file, angle)
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}_rotated.pdf`] }
    })
  }

  return (
    <ToolLayout title="Rotate PDF" description="Rotate all pages to the correct orientation.">
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <div className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5">
              <p className="text-sm font-medium">Rotation angle</p>
              <div className="grid grid-cols-3 gap-3">
                {([90, 180, 270] as RotationAngle[]).map((a) => (
                  <button key={a} type="button" onClick={() => setAngle(a)}
                    className={`rounded-xl border py-3 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${angle === a ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}>
                    {a === 90 ? '90° Right' : a === 180 ? '180°' : '90° Left'}
                  </button>
                ))}
              </div>
              <button type="button" onClick={handle} className={btn}>
                <RotateCw className="size-5" /> Rotate PDF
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
