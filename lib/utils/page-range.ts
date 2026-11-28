/**
 * Parse a page range string into a sorted, deduplicated array of 1-based page numbers.
 * Supports: "1-3, 5, 8-10", "odd", "even", "last", comma-separated combos.
 */
export function parsePageRange(input: string, totalPages: number): number[] {
  if (totalPages < 1) return []
  const all = Array.from({ length: totalPages }, (_, i) => i + 1)
  const trimmed = input.trim().toLowerCase()

  if (trimmed === 'all') return all
  if (trimmed === 'odd') return all.filter((n) => n % 2 !== 0)
  if (trimmed === 'even') return all.filter((n) => n % 2 === 0)
  if (trimmed === 'last') return [totalPages]

  const pages = new Set<number>()

  for (const part of trimmed.split(',')) {
    const seg = part.trim()
    if (!seg) continue

    if (seg === 'odd') {
      all.filter((n) => n % 2 !== 0).forEach((n) => pages.add(n))
      continue
    }
    if (seg === 'even') {
      all.filter((n) => n % 2 === 0).forEach((n) => pages.add(n))
      continue
    }
    if (seg === 'last') {
      pages.add(totalPages)
      continue
    }

    const rangeMatch = seg.match(/^(\d+)\s*-\s*(\d+)$/)
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10)
      const end = parseInt(rangeMatch[2], 10)
      for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
        if (i >= 1 && i <= totalPages) pages.add(i)
      }
      continue
    }

    const single = parseInt(seg, 10)
    if (!isNaN(single) && single >= 1 && single <= totalPages) {
      pages.add(single)
    }
  }

  return Array.from(pages).sort((a, b) => a - b)
}

export function formatPageRange(pages: number[]): string {
  if (!pages.length) return ''
  const sorted = [...pages].sort((a, b) => a - b)
  const ranges: string[] = []
  let start = sorted[0]
  let end = sorted[0]

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i]
    } else {
      ranges.push(start === end ? `${start}` : `${start}-${end}`)
      start = sorted[i]
      end = sorted[i]
    }
  }
  ranges.push(start === end ? `${start}` : `${start}-${end}`)
  return ranges.join(', ')
}
