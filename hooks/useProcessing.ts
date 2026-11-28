'use client'

import { useState, useCallback } from 'react'

export type ProcessingState =
  | { status: 'idle' }
  | { status: 'processing'; progress: number; message: string }
  | { status: 'done'; blobs: Blob[]; filenames: string[] }
  | { status: 'error'; message: string }

export function useProcessing() {
  const [state, setState] = useState<ProcessingState>({ status: 'idle' })

  const start = useCallback(
    async (
      task: (
        onProgress: (pct: number, msg?: string) => void,
      ) => Promise<{ blobs: Blob[]; filenames: string[] }>,
    ) => {
      setState({ status: 'processing', progress: 0, message: 'Starting…' })
      try {
        const result = await task((pct, msg = 'Processing…') => {
          setState({ status: 'processing', progress: pct, message: msg })
        })
        setState({ status: 'done', ...result })
      } catch (err) {
        setState({
          status: 'error',
          message: err instanceof Error ? err.message : 'An unknown error occurred.',
        })
      }
    },
    [],
  )

  const reset = useCallback(() => setState({ status: 'idle' }), [])

  return { state, start, reset }
}
