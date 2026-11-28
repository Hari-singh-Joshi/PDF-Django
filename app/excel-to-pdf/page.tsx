'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { stemName } from '@/lib/utils/download'
import { Layers2 } from 'lucide-react'

async function excelToPdf(file: File): Promise<Blob> {
  const XLSX = await import('xlsx')
  const { jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')
  const bytes = await file.arrayBuffer()
  const wb = XLSX.read(bytes, { type: 'array' })
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' })
  wb.SheetNames.forEach((name, idx) => {
    if (idx > 0) doc.addPage()
    const sheet = wb.Sheets[name]
    const rows = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 }) as string[][]
    if (!rows.length) return
    doc.setFontSize(12)
    doc.text(name, 40, 30)
    autoTable(doc, { head: [rows[0].map(String)], body: rows.slice(1).map((r) => r.map(String)), startY: 45, styles: { fontSize: 8, cellPadding: 3 }, headStyles: { fillColor: [82, 130, 255] } })
  })
  return new Blob([doc.output('arraybuffer')], { type: 'application/pdf' })
}

export default function ExcelToPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const { state, start, reset } = useProcessing()
  function handleReset() { setFile(null); reset() }

  async function handle() {
    if (!file) return
    await start(async (p) => {
      p(20, 'Converting spreadsheet…')
      const blob = await excelToPdf(file)
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}.pdf`] }
    })
  }

  return (
    <ToolLayout title="Excel to PDF (Beta)" description="Convert Excel spreadsheets to PDF. Each sheet becomes a page.">
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/40 dark:bg-amber-950/20 dark:text-amber-300">
        ⚠️ Beta: Charts and complex formatting are not supported.
      </div>
      {state.status === 'idle' && (
        <>
          <FileDropzone accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}
          {file && (
            <button type="button" onClick={handle}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Layers2 className="size-5" /> Convert to PDF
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
