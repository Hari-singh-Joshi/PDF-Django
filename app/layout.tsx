import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: '📄 PDFKit — Private PDF tools, right in your browser',
    template: '%s | 📄 PDFKit',
  },
  description:
    'Free, private PDF tools to merge, split, convert, and edit documents. Your files never leave your device.',
  applicationName: 'PDFKit',
  keywords: ['PDF tools', 'merge PDF', 'convert PDF', 'private PDF editor'],
  openGraph: {
    type: 'website',
    siteName: 'PDFKit',
    title: 'PDFKit — Private PDF tools, right in your browser',
    description:
      'Free PDF tools that work locally on your device. No uploads, no account needed.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PDFKit — Private PDF tools, right in your browser',
    description:
      'Free PDF tools that work locally on your device. No uploads, no account needed.',
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfcff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f1a' },
  ],
}

// Injected before React hydrates — reads localStorage, falls back to 'light'
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}}catch(e){}})();`

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-sync-scripts */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
