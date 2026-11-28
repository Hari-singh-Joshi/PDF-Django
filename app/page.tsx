'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  FileText,
  LockKeyhole,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { categories, tools, type ToolCategory } from '@/tools'

function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
  }, [])

  function toggle() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  )
}

const categoryColors: Record<string, string> = {
  Organize: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  Optimize:
    'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300',
  Convert:
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  Edit: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  Security: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
}

const iconBg: Record<string, string> = {
  Organize: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400',
  Optimize:
    'bg-violet-100 text-violet-600 dark:bg-violet-900/50 dark:text-violet-400',
  Convert:
    'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-400',
  Edit: 'bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400',
  Security:
    'bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400',
}

export default function HomePage() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'All'>(
    'All',
  )

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tools.filter((t) => {
      const catMatch = activeCategory === 'All' || t.category === activeCategory
      const qMatch =
        !q ||
        `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(q)
      return catMatch && qMatch
    })
  }, [activeCategory, query])

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Nav ── */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="PDFKit home"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <FileText className="size-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight">PDFKit</span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground sm:flex">
              <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
              CodeShastra07
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden border-b border-border/50">
        {/* subtle grid bg */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,oklch(0.88_0.01_240/40%)_1px,transparent_1px),linear-gradient(to_bottom,oklch(0.88_0.01_240/40%)_1px,transparent_1px)] bg-[size:40px_40px] dark:bg-[linear-gradient(to_right,oklch(1_0_0/4%)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/4%)_1px,transparent_1px)]"
        />
        {/* glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-72 w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative mx-auto flex w-full max-w-7xl flex-col items-center px-5 py-20 text-center sm:px-8 sm:py-28">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            100% private · 100% in your browser
          </div>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
            PDF tools that{' '}
            <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
              respect your privacy
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Merge, split, compress, convert and edit PDFs — all processed
            locally. Your files never leave your device.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              size="lg"
              className="gap-2 shadow-md shadow-primary/20"
              onClick={() =>
                document
                  .getElementById('tools')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              <Zap className="size-4" aria-hidden="true" />
              Explore all tools
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
            {[
              { icon: ShieldCheck, label: 'Files stay on your device' },
              { icon: Sparkles, label: 'Free, no account needed' },
              { icon: Zap, label: 'Instant, no waiting' },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2">
                <Icon className="size-4 text-primary" aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tools ── */}
      <section
        id="tools"
        className="mx-auto w-full max-w-7xl scroll-mt-20 px-5 py-14 sm:px-8"
      >
        {/* toolbar */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              The Toolbox
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              What do you need to do?
            </h2>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools…"
              aria-label="Search PDF tools"
              className="pl-9"
            />
          </div>
        </div>

        {/* category pills */}
        <nav
          aria-label="Filter by category"
          className="mb-8 flex flex-wrap gap-2"
        >
          {(['All', ...categories] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'border border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* grid */}
        {filteredTools.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => {
              const Icon = tool.icon
              return (
                <Link
                  key={tool.slug}
                  href={`/${tool.slug}`}
                  className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="h-full border-border/70 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-lg group-hover:shadow-primary/8">
                    <CardContent className="flex items-start gap-4 p-5">
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconBg[tool.category] ?? 'bg-muted text-foreground'}`}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-sm font-semibold">
                          {tool.title}
                          {tool.beta && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
                              Beta
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                          {tool.description}
                        </span>
                        <span
                          className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${categoryColors[tool.category] ?? ''}`}
                        >
                          {tool.category}
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="mt-1 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                      />
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-14 text-center">
            <p className="text-sm text-muted-foreground">
              No tools match &ldquo;{query}&rdquo;. Try a different search.
            </p>
          </div>
        )}
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border/60 bg-card/50">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-foreground">PDFKit</span>
            <span>Designed &amp; built by Hari Singh Joshi</span>
          </div>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
            No file uploads · No account · 100% private
          </span>
        </div>
      </footer>
    </div>
  )
}
