'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { splitPdfByRange, splitPdfEveryN } from '@/lib/pdf/split'
import { stemName } from '@/lib/utils/download'
import { Scissors } from 'lucide-react'

export default function SplitPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<'range' | 'every'>('range')
  const [rangeStr, setRangeStr] = useState('1-3')
  const [everyN, setEveryN] = useState(1)
  const { state, start, reset } = useProcessing()

  function handleReset() { setFile(null); reset() }

  async function handleSplit() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid file'); return }
    await start(async (onProgress) => {
      onProgress(10, 'Splitting…')
      const stem = stemName(file)
      if (mode === 'range') {
        const blob = await splitPdfByRange(file, rangeStr)
        onProgress(100, 'Done!')
        return { blobs: [blob], filenames: [`${stem}_split.pdf`] }
      } else {
        const blobs = await splitPdfEveryN(file, everyN)
        onProgress(100, 'Done!')
        return { blobs, filenames: blobs.map((_, i) => `${stem}_part${i + 1}.pdf`) }
      }
    })
  }

  return (
    <ToolLayout title="Split PDF" description="Extract a page range or split into equal chunks.">
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <div className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5">
              <div className="flex gap-2">
                {(['range', 'every'] as const).map((m) => (
                  <button key={m} type="button" onClick={() => setMode(m)}
                    className={`flex-1 rounded-xl border py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mode === m ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'}`}>
                    {m === 'range' ? 'By page range' : 'Every N pages'}
                  </button>
                ))}
              </div>
              {mode === 'range' ? (
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Page range</label>
                  <input value={rangeStr} onChange={(e) => setRangeStr(e.target.value)} placeholder="e.g. 1-3, 5, 8-10"
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                  <p className="mt-1 text-xs text-muted-foreground">Supports: 1-3, 5, odd, even, last</p>
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block text-sm font-medium">Pages per chunk</label>
                  <input type="number" min={1} value={everyN} onChange={(e) => setEveryN(Math.max(1, parseInt(e.target.value) || 1))}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                </div>
              )}
              <button type="button" onClick={handleSplit}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Scissors className="size-5" /> Split PDF
              </button>
            </div>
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
