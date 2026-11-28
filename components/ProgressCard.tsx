'use client'

import { Loader2 } from 'lucide-react'

type Props = { progress: number; message: string }

export function ProgressCard({ progress, message }: Props) {
  return (
    <div className="mt-6 rounded-2xl border border-border bg-card p-6">
      <div className="mb-3 flex items-center gap-3">
        <Loader2 className="size-5 animate-spin text-primary" />
        <p className="text-sm font-medium text-foreground">{message}</p>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${Math.max(4, progress)}%` }}
        />
      </div>
      <p className="mt-2 text-right text-xs text-muted-foreground">{Math.round(progress)}%</p>
    </div>
  )
}
