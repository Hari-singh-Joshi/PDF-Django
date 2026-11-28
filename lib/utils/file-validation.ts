import { appConfig } from '@/config'

export class FileValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'FileValidationError'
  }
}

/** Check PDF magic bytes: %PDF */
export async function isPdf(file: File): Promise<boolean> {
  const buf = await file.slice(0, 4).arrayBuffer()
  const bytes = new Uint8Array(buf)
  return (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  )
}

/** Check image magic bytes: PNG, JPEG, WEBP, GIF */
export async function isImage(file: File): Promise<boolean> {
  const buf = await file.slice(0, 12).arrayBuffer()
  const b = new Uint8Array(buf)
  const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
  const isJpeg = b[0] === 0xff && b[1] === 0xd8
  const isWebp =
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x41
  const isGif = b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46
  return isPng || isJpeg || isWebp || isGif
}

export function validateFileSize(file: File): void {
  if (file.size > appConfig.maxFileSizeBytes) {
    const mb = Math.round(appConfig.maxFileSizeBytes / 1024 / 1024)
    throw new FileValidationError(
      `"${file.name}" exceeds the ${mb} MB limit (${(file.size / 1024 / 1024).toFixed(1)} MB).`,
    )
  }
}

export function validateFileCount(files: File[]): void {
  if (files.length > appConfig.maxFiles) {
    throw new FileValidationError(
      `Too many files. Maximum is ${appConfig.maxFiles}, you selected ${files.length}.`,
    )
  }
}

export async function validatePdf(file: File): Promise<void> {
  validateFileSize(file)
  if (!(await isPdf(file))) {
    throw new FileValidationError(
      `"${file.name}" does not appear to be a valid PDF file.`,
    )
  }
}

export async function validatePdfs(files: File[]): Promise<void> {
  validateFileCount(files)
  await Promise.all(files.map(validatePdf))
}

export async function validateImages(files: File[]): Promise<void> {
  validateFileCount(files)
  for (const file of files) {
    validateFileSize(file)
    if (!(await isImage(file))) {
      throw new FileValidationError(
        `"${file.name}" is not a supported image (JPEG, PNG, WebP, GIF).`,
      )
    }
  }
}
