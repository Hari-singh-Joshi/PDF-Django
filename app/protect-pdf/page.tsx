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
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react'

const inp = 'flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

type Perms = { print: boolean; copy: boolean; modify: boolean }

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-background px-4 py-3 transition-colors hover:bg-muted/40">
      <span className="text-sm font-medium">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${checked ? 'bg-primary' : 'bg-muted'}`}
      >
        <span className={`inline-block size-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </label>
  )
}

export default function ProtectPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [userPw, setUserPw] = useState('')
  const [ownerPw, setOwnerPw] = useState('')
  const [showUser, setShowUser] = useState(false)
  const [showOwner, setShowOwner] = useState(false)
  const [perms, setPerms] = useState<Perms>({ print: true, copy: true, modify: false })
  const { state, start, reset } = useProcessing()

  function handleReset() { setFile(null); setUserPw(''); setOwnerPw(''); reset() }

  async function handle() {
    if (!file || !userPw.trim()) return
    try { await validatePdf(file) } catch (e) { alert(e instanceof Error ? e.message : 'Invalid file'); return }

    await start(async (p) => {
      p(10, 'Loading encryption engine…')
      const { qpdfProtect } = await import('@/lib/pdf/qpdf')
      p(40, 'Encrypting with AES-256…')
      const blob = await qpdfProtect(file, userPw, ownerPw || userPw, perms)
      p(100, 'Done!')
      return { blobs: [blob], filenames: [`${stemName(file)}_protected.pdf`] }
    })
  }

  return (
    <ToolLayout title="Protect PDF" description="Encrypt your PDF with AES-256 password protection.">

      {/* feature badge */}
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4">
        <ShieldCheck className="size-5 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-semibold text-foreground">AES-256 encryption</p>
          <p className="text-xs text-muted-foreground">Industry-standard encryption runs entirely in your browser. Your file never leaves your device.</p>
        </div>
      </div>

      {state.status === 'idle' && (
        <>
          <FileDropzone multiple={false} onFilesSelected={(f) => setFile(f[0])} />
          {file && <FileList files={[file]} onRemove={() => setFile(null)} />}

          {file && (
            <div className="mt-6 space-y-5 rounded-2xl border border-border bg-card p-5">

              {/* passwords */}
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    User password <span className="text-muted-foreground">(required to open)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showUser ? 'text' : 'password'}
                      value={userPw}
                      onChange={(e) => setUserPw(e.target.value)}
                      placeholder="Password to open the PDF"
                      className={`${inp} pr-10`}
                    />
                    <button type="button" onClick={() => setShowUser(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showUser ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Owner password <span className="text-muted-foreground">(optional — controls permissions)</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showOwner ? 'text' : 'password'}
                      value={ownerPw}
                      onChange={(e) => setOwnerPw(e.target.value)}
                      placeholder="Leave blank to use same as user password"
                      className={`${inp} pr-10`}
                    />
                    <button type="button" onClick={() => setShowOwner(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showOwner ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* permissions */}
              <div>
                <p className="mb-2 text-sm font-medium">Permissions for recipients</p>
                <div className="space-y-2">
                  <Toggle label="Allow printing" checked={perms.print} onChange={(v) => setPerms(p => ({ ...p, print: v }))} />
                  <Toggle label="Allow copying text" checked={perms.copy} onChange={(v) => setPerms(p => ({ ...p, copy: v }))} />
                  <Toggle label="Allow modifications" checked={perms.modify} onChange={(v) => setPerms(p => ({ ...p, modify: v }))} />
                </div>
              </div>

              <button
                type="button"
                onClick={handle}
                disabled={!userPw.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                <LockKeyhole className="size-5" />
                Encrypt PDF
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

      {state.status === 'done' && (
        <ResultCard blobs={state.blobs} filenames={state.filenames} onReset={handleReset} />
      )}
    </ToolLayout>
  )
}
