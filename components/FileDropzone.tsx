'use client'

import { useCallback, useRef, useState } from 'react'
import { CloudUpload, ShieldCheck } from 'lucide-react'

export type FileDropzoneProps = {
  accept?: string
  multiple?: boolean
  onFilesSelected?: (files: File[]) => void
}

export function FileDropzone({
  accept = '.pdf,application/pdf',
  multiple = true,
  onFilesSelected,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = useCallback(
    (list: FileList | null) => {
      if (list?.length) onFilesSelected?.(Array.from(list))
    },
    [onFilesSelected],
  )

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
      onDragEnter={(e) => { e.preventDefault(); setIsDragging(true) }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragging(false) }}
      onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files) }}
      role="button"
      tabIndex={0}
      aria-label="Click or drag files here to upload"
      className={[
        'relative cursor-pointer select-none rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-14',
        isDragging
          ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10'
          : 'border-border bg-card hover:border-primary/60 hover:bg-muted/30',
      ].join(' ')}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => { handleFiles(e.target.files); e.target.value = '' }}
      />

      <div className={[
        'mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl transition-colors',
        isDragging ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground',
      ].join(' ')}>
        <CloudUpload className="size-8" />
      </div>

      <p className="text-base font-semibold text-foreground">
        {isDragging ? 'Drop to upload' : 'Click or drag files here'}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {multiple ? 'You can select multiple files' : 'Select one file'}
      </p>

      <div className="pointer-events-none mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm">
        <CloudUpload className="size-4" />
        Select {multiple ? 'files' : 'file'}
      </div>

      <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-primary" />
        Processed on your device — never uploaded
      </p>
    </div>
  )
}
