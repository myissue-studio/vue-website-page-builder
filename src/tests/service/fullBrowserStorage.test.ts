// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocalStorageManager } from '../../services/LocalStorageManager'

const LIMIT = 10_000
const page = (size: number, savedAt = '2026-12-01T00:00:00.000Z') => ({
  components: [{ title: 'Text', html_code: `<section>${'x'.repeat(size)}</section>` }],
  pageBuilderContentSavedAt: savedAt,
  pageSettings: { classes: '', style: '' },
})
const history = (size: number, savedAt?: string) => JSON.stringify([page(size, savedAt)])

describe('full browser storage', () => {
  beforeEach(() => {
    localStorage.clear()
    const original = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      const others = Object.keys(this)
        .filter((k) => k !== key)
        .reduce((sum, k) => sum + k.length + (this.getItem(k) ?? '').length, 0)
      if (others + key.length + value.length > LIMIT) {
        throw new DOMException('full', 'QuotaExceededError')
      }
      original.call(this, key, value)
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('removes the oldest undo history of other pages first', () => {
    localStorage.setItem('page-builder-a-history', history(4000, '2026-12-10T00:00:00.000Z'))
    localStorage.setItem('page-builder-b-history', history(4000, '2026-11-10T00:00:00.000Z'))

    expect(LocalStorageManager.setItemMakingRoom('page-builder-c', 'y'.repeat(3000))).toBe(true)
    expect(localStorage.getItem('page-builder-b-history')).toBeNull()
    expect(localStorage.getItem('page-builder-a-history')).not.toBeNull()
  })

  it('never removes page drafts or data of the host app, and reports when it does not fit', () => {
    localStorage.setItem('page-builder-other', 'd'.repeat(4000))
    localStorage.setItem('host-app-history', 'h'.repeat(4000))

    expect(LocalStorageManager.setItemMakingRoom('page-builder-c', 'y'.repeat(5000))).toBe(false)
    expect(localStorage.getItem('page-builder-other')).toHaveLength(4000)
    expect(localStorage.getItem('host-app-history')).toHaveLength(4000)
  })

  it('keeps the newest undo steps that fit', () => {
    for (let i = 0; i < 8; i++) LocalStorageManager.addToHistory('page-builder-c', page(2000 + i))

    const kept = LocalStorageManager.getHistory('page-builder-c') as ReturnType<typeof page>[]
    expect(kept.length).toBeGreaterThan(1)
    expect(kept[kept.length - 1]).toEqual(page(2007))
  })

  it('cleans up undo histories that are old or have no page draft', () => {
    const old = new Date('2026-12-01T00:00:00.000Z')
    localStorage.setItem('page-builder-old', 'x')
    localStorage.setItem('page-builder-old-history', history(10, '2026-11-01T00:00:00.000Z'))
    localStorage.setItem('page-builder-new', 'x')
    localStorage.setItem('page-builder-new-history', history(10, '2026-12-05T00:00:00.000Z'))
    localStorage.setItem('page-builder-gone-history', history(10, '2026-12-05T00:00:00.000Z'))
    localStorage.setItem('page-builder-open-history', history(10, '2026-11-01T00:00:00.000Z'))

    LocalStorageManager.deleteStaleHistories(old, 'page-builder-open')

    expect(Object.keys(localStorage).sort()).toEqual([
      'page-builder-new',
      'page-builder-new-history',
      'page-builder-old',
      'page-builder-open-history',
    ])
  })
})
