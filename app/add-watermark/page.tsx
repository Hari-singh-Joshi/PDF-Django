'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { addWatermark } from '@/lib/pdf/watermark'
import { stemName } from '@/lib/utils/download'
import { Stamp } from 'lucide-react'

const inp = 'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function AddWatermarkPage() {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('CONFIDENTIAL')
  const [opacity, setOpacity] = useState(25)
  const [rotation, setRotation] = useState(45)
  const [fontSize, setFontSize] = useState(48)
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file || !text.trim()) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid'); return }
    await start(async (p) => {
      p(20, 'Adding watermark…')
      const blob = await addWatermark(file, { text, opacity: opacity / 100, rotation, fontSize })
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}_watermarked.pdf`] }
    })
  }

  return (
    <ToolLayout title="Add Watermark" description="Stamp a text watermark on every page of your PDF.">
      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <div className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Watermark text</label>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="CONFIDENTIAL" className={inp} />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-medium">Opacity: {opacity}%</label>
                  <input type="range" min={5} max={80} value={opacity} onChange={(e) => setOpacity(parseInt(e.target.value))} className="w-full accent-primary" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Rotation: {rotation}°</label>
                  <input type="range" min={0} max={360} value={rotation} onChange={(e) => setRotation(parseInt(e.target.value))} className="w-full accent-primary" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Font size: {fontSize}px</label>
                  <input type="range" min={12} max={96} value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} className="w-full accent-primary" />
                </div>
              </div>
              <button type="button" onClick={handle} disabled={!text.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none">
                <Stamp className="size-5" /> Add Watermark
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
