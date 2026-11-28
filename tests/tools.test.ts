import { describe, expect, it } from 'vitest'
import { categories, tools } from '../tools'

describe('PDF tool registry', () => {
  it('contains unique, URL-safe slugs', () => {
    const slugs = tools.map((tool) => tool.slug)

    expect(new Set(slugs).size).toBe(slugs.length)
    expect(slugs.every((slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))).toBe(
      true,
    )
  })

  it('assigns every tool to a supported category', () => {
    expect(tools.length).toBeGreaterThan(0)
    expect(tools.every((tool) => categories.includes(tool.category))).toBe(true)
  })
})
