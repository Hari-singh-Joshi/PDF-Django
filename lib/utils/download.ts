import { saveAs } from 'file-saver'

export function downloadBlob(blob: Blob, filename: string): void {
  saveAs(blob, filename)
}

export function sanitizeFilename(name: string): string {
  return name
    .replace(/[^\w\s.\-()[\]]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 200)
}

export function stemName(file: File): string {
  return file.name.replace(/\.[^.]+$/, '')
}
