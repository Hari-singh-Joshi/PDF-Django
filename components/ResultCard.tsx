'use client'

import { CheckCircle, Download, RefreshCw } from 'lucide-react'
import { downloadBlob } from '@/lib/utils/download'

type Props = {
  blobs: Blob[]
  filenames: string[]
  onReset: () => void
}

export function ResultCard({ blobs, filenames, onReset }: Props) {
  async function downloadAll() {
    if (blobs.length === 1) {
      downloadBlob(blobs[0], filenames[0])
      return
    }
    const JSZip = (await import('jszip')).default
    const zip = new JSZip()
    blobs.forEach((b, i) => zip.file(filenames[i], b))
    const zipBlob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(zipBlob, 'pdfkit-output.zip')
  }

  return (
    <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5 dark:border-green-800/40 dark:bg-green-950/20">
      <div className="mb-4 flex items-center gap-2">
        <CheckCircle className="size-5 text-green-600 dark:text-green-400" />
        <p className="font-semibold text-green-800 dark:text-green-300">
          Done! {blobs.length} file{blobs.length !== 1 ? 's' : ''} ready.
        </p>
      </div>

      <div className="space-y-2">
        {blobs.map((blob, i) => (
          <div key={i} className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{filenames[i]}</span>
            <div className="ml-3 flex shrink-0 items-center gap-3">
              <span className="text-xs text-muted-foreground">{(blob.size / 1024).toFixed(0)} KB</span>
              <button
                type="button"
                onClick={() => downloadBlob(blob, filenames[i])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Download className="size-3.5" />
                Download
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {blobs.length > 1 && (
          <button
            type="button"
            onClick={downloadAll}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Download className="size-4" />
            Download all as ZIP
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RefreshCw className="size-4" />
          Start over
        </button>
      </div>
    </div>
  )
}
