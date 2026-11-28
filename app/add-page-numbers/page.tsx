'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { addPageNumbers, type PageNumberOptions } from '@/lib/pdf/page-numbers'
import { stemName } from '@/lib/utils/download'
import { ListOrdered } from 'lucide-react'

const inp = 'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const POSITIONS: { label: string; value: PageNumberOptions['position'] }[] = [
  { label: 'Bottom Center', value: 'bottom-center' },
  { label: 'Bottom Left', value: 'bottom-left' },
  { label: 'Bottom Right', value: 'bottom-right' },
  { label: 'Top Center', value: 'top-center' },
]

export default function AddPageNumbersPage() {
  const [file, setFile] = useState<File | null>(null)
  const [position, setPosition] = useState<PageNumberOptions['position']>('bottom-center')
  const [startFrom, setStartFrom] = useState(1)
  const [prefix, setPrefix] = useState('')
  const [suffix, setSuffix] = useState('')
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(20, 'Adding page numbers…')
      const blob = await addPageNumbers(file, { position, startFrom, prefix, suffix })
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}_numbered.pdf`] }
    })
  }

  return (
    <ToolLayout title="Add Page Numbers" description="Stamp page numbers onto every page of your PDF.">
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <div className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5">
              <div>
                <p className="mb-2 text-sm font-medium">Position</p>
                <div className="grid grid-cols-2 gap-2">
                  {POSITIONS.map((pos) => (
                    <button key={pos.value} type="button" onClick={() => setPosition(pos.value)}
                      className={`rounded-xl border py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${position === pos.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}>
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="mb-1 block text-xs font-medium">Start from</label><input type="number" min={1} value={startFrom} onChange={(e) => setStartFrom(parseInt(e.target.value) || 1)} className={inp} /></div>
                <div><label className="mb-1 block text-xs font-medium">Prefix</label><input value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="Page " className={inp} /></div>
                <div><label className="mb-1 block text-xs font-medium">Suffix</label><input value={suffix} onChange={(e) => setSuffix(e.target.value)} placeholder=" of N" className={inp} /></div>
              </div>
              <button type="button" onClick={handle}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <ListOrdered className="size-5" /> Add Page Numbers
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
