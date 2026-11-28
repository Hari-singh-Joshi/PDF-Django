'use client'

import { useState } from 'react'
import { ToolLayout } from '@/components/ToolLayout'
import { FileDropzone } from '@/components/FileDropzone'
import { FileList } from '@/components/FileList'
import { ProgressCard } from '@/components/ProgressCard'
import { ResultCard } from '@/components/ResultCard'
import { useProcessing } from '@/hooks/useProcessing'
import { validatePdf } from '@/lib/utils/file-validation'
import { stemName } from '@/lib/utils/download'
import { Eye, EyeOff, ShieldCheck, UnlockKeyhole } from 'lucide-react'

const inp = 'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function UnlockPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const { state, start, reset } = useProcessing()

  function handleReset() { setFile(null); setPassword(''); reset() }

  async function handle() {
    if (!file) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid file'); return }

    await start(async (p) => {
      p(10, 'Loading decryption engine…')
      const { qpdfUnlock } = await import('@/lib/pdf/qpdf')
      p(40, 'Decrypting PDF…')

      try {
        const blob = await qpdfUnlock(file, password)
        p(100, 'Done!')
        return { blobs: [blob], filenames: [`${stemName(file)}_unlocked.pdf`] }
      } catch (err) {
        const msg = err instanceof Error ? err.message : ''
        if (msg === 'wrong-password') {
          throw new Error('Incorrect password. Please check and try again.')
        }
        if (msg.toLowerCase().includes('corrupt') || msg.toLowerCase().includes('damaged')) {
          throw new Error('This PDF appears to be corrupt or damaged and cannot be unlocked.')
        }
        throw new Error('Could not unlock this PDF. It may use unsupported encryption. (' + msg + ')')
      }
    })
  }

  return (
    <ToolLayout title="Unlock PDF" description="Remove AES-256 password protection from a PDF file.">

      {/* info badge */}
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4">
        <ShieldCheck className="size-5 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-semibold text-foreground">Decrypts in your browser</p>
          <p className="text-xs text-muted-foreground">Your file and password are never sent to any server. Everything runs locally.</p>
        </div>
      </div>

      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}

          {file && (
            <div className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Password{' '}
                  <span className="font-normal text-muted-foreground">
                    — leave blank if the file only has an owner password
                  </span>
                </label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handle() }}
                    placeholder="Enter PDF password"
                    className={`${inp} pr-10`}
                  />
                  <button type="button" onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handle}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <UnlockKeyhole className="size-5" />
                Unlock PDF
              </button>
            </div>
          )}
        </>
      )}

      {state.status === 'processing' && <ProgressCard progress={state.progress} message={state.message} />}

      {state.status === 'error' && (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm font-medium text-destructive">{state.message}</p>
          <button type="button" onClick={handleReset}
            className="mt-3 rounded-lg border border-border bg-background px-3 py-1.5 text-sm transition-colors hover:bg-muted">
            Try again
          </button>
        </div>
      )}

      {state.status === 'done' && (
        <ResultCard blobs={state.blobs} filenames={state.filenames} onReset={handleReset} />
      )}
    </ToolLayout>
  )
}
