'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { PDFDocument } from 'pdf-lib'
import { stemName } from '@/lib/utils/download'
import { ArrowDownUp, Trash2 } from 'lucide-react'

export default function OrganizePdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [order, setOrder] = useState<number[]>([])
  const { state, start, reset } = useProcessing()

  async function handleFile(files: File[]) {
    const f = files[0]
    try {
      await validatePdf(f)
      const bytes = await f.arrayBuffer()
      const doc = await PDFDocument.load(bytes)
      setFile(f)
      setOrder(Array.from({ length: doc.getPageCount() }, (_, i) => i + 1))
    } catch (e) { alert(e instanceof Error ? e.message : 'Invalid PDF') }
  }

  function move(i: number, dir: -1 | 1) {
    setOrder((prev) => {
      const next = [...prev]
      const j = i + dir
      if (j < 0 || j >= next.length) return prev
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  }

  function handleReset() { setFile(null); setOrder([]); reset() }

  async function handle() {
    if (!file || !order.length) return
    await start(async (p) => {
      p(20, 'Reordering pages…')
      const bytes = await file.arrayBuffer()
      const src = await PDFDocument.load(bytes)
      const out = await PDFDocument.create()
      const copied = await out.copyPages(src, order.map((n) => n - 1))
      copied.forEach((pg) => out.addPage(pg))
      const saved = await out.save()
      p(100, 'Done!')
      return { blobs: [new Blob([saved], { type: 'application/pdf' })], filenames: [`${stemName(file)}_organized.pdf`] }
    })
  }

  return (
    <ToolLayout title="Organize PDF" description="Reorder or remove pages using the controls below.">
      {state.status === 'idle' && (
        <>
          {!file ? (
            <FileDropzone multiple={false} onFilesSelected={handleFile} />
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{order.length} pages — use arrows to reorder, ✕ to remove</p>
              <div className="max-h-96 space-y-2 overflow-y-auto rounded-2xl border border-border bg-card p-3">
                {order.map((pageNum, i) => (
                  <div key={`${pageNum}-${i}`} className="flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">{i + 1}</span>
                    <span className="flex-1 text-sm font-medium">Page {pageNum}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30">↑</button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === order.length - 1} className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30">↓</button>
                      <button type="button" onClick={() => setOrder((p) => p.filter((_, idx) => idx !== i))} className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-destructive">
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" onClick={handle} disabled={!order.length}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none">
                <ArrowDownUp className="size-5" /> Apply Changes
              </button>
              <button type="button" onClick={handleReset} className="flex w-full items-center justify-center rounded-xl border border-border bg-background px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                Start over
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
