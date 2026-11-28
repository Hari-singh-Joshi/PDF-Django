'use client'

// qpdf-wasm is a CJS-only Emscripten bundle that cannot be processed by
// Turbopack. We serve a patched copy from /public/_qpdf/qpdf.js that sets
// window.__qpdfModule = Module, then call it as a factory here.

/* eslint-disable @typescript-eslint/no-explicit-any */

const IN = '/work/in.pdf'
const OUT = '/work/out.pdf'
const MOUNT = '/work'

let _instance: any = null

function loadScript(src: string): Promise<void> {
  if (document.querySelector(`script[src="${src}"]`)) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = src
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('Failed to load ' + src))
    document.head.appendChild(s)
  })
}

async function getInstance(): Promise<any> {
  if (_instance) return _instance
  await loadScript('/_qpdf/qpdf.js')
  const factory: any = (window as any).__qpdfModule
  if (typeof factory !== 'function') {
    throw new Error('qpdf-wasm did not load correctly.')
  }
  _instance = await factory({ locateFile: () => '/_qpdf/qpdf.wasm' })
  return _instance
}

function resetInstance() {
  _instance = null
}

async function setup(qpdf: any, fileBlob: Blob) {
  try { qpdf.FS.mkdir(MOUNT) } catch { /* already exists */ }
  const bytes = new Uint8Array(await fileBlob.arrayBuffer())
  qpdf.FS.writeFile(IN, bytes)
}

function teardown(qpdf: any) {
  try { qpdf.FS.unlink(IN) } catch { /* ignore */ }
  try { qpdf.FS.unlink(OUT) } catch { /* ignore */ }
}

export async function qpdfProtect(
  file: File,
  userPassword: string,
  ownerPassword: string,
  permissions: { print: boolean; copy: boolean; modify: boolean },
): Promise<Blob> {
  const qpdf = await getInstance()
  const blob = new Blob([await file.arrayBuffer()], { type: 'application/pdf' })
  await setup(qpdf, blob)
  try {
    const args: string[] = ['--encrypt', userPassword, ownerPassword, '256']
    if (!permissions.print)  args.push('--print=none')
    if (!permissions.copy)   args.push('--extract=n')
    if (!permissions.modify) args.push('--modify=none')
    args.push('--', IN, OUT)
    let code: number
    try {
      code = qpdf.callMain(args)
    } catch (e) {
      resetInstance()
      throw new Error('qpdf encryption failed: ' + String(e))
    }
    if (code !== 0) throw new Error('qpdf encryption failed (exit ' + code + ')')
    const result: Uint8Array = qpdf.FS.readFile(OUT)
    return new Blob([result], { type: 'application/pdf' })
  } finally {
    teardown(qpdf)
  }
}

export async function qpdfUnlock(file: File, password: string): Promise<Blob> {
  const qpdf = await getInstance()
  const blob = new Blob([await file.arrayBuffer()], { type: 'application/pdf' })
  await setup(qpdf, blob)
  try {
    const args = ['--password=' + password, '--decrypt', IN, OUT]
    let code: number
    try {
      code = qpdf.callMain(args)
    } catch (e) {
      resetInstance()
      const msg = String(e).toLowerCase()
      if (msg.includes('invalid password') || msg.includes('password')) throw new Error('wrong-password')
      throw new Error('qpdf failed: ' + String(e))
    }
    if (code !== 0) {
      if (code === 2) throw new Error('wrong-password')
      throw new Error('qpdf failed (exit ' + code + ')')
    }
    const result: Uint8Array = qpdf.FS.readFile(OUT)
    return new Blob([result], { type: 'application/pdf' })
  } finally {
    teardown(qpdf)
  }
}
