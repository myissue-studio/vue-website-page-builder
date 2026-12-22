import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

describe('built-in themes and components', () => {
  it.each(['themes.ts', 'component.ts'])('%s contains only English default text', (file) => {
    const source = readFileSync(resolve(process.cwd(), 'src/utils/html-elements', file), 'utf8')
    expect(source).not.toMatch(/[æøåÆØÅ]/)
    expect(source).not.toMatch(/Begynd at tilpasse|visualiseringer/)
  })
})
