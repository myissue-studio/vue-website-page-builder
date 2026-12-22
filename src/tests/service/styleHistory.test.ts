// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { PageBuilderService } from '../../services/PageBuilderService'
import { usePageBuilderStateStore } from '../../stores/page-builder-state'
import { LocalStorageManager } from '../../services/LocalStorageManager'

const KEY = 'style-history-key'

async function setup() {
  setActivePinia(createPinia())
  const store = usePageBuilderStateStore()
  store.setLocalStorageItemName(KEY)
  document.body.innerHTML = `
    <div id="pagebuilder" data-builder-canvas>
      <section data-component-title="Hero"><div id="target"><p>Hello</p></div></section>
    </div>`
  const target = document.getElementById('target') as HTMLElement
  const service = new PageBuilderService(store)
  ;(service as unknown as { saveDomComponentsToLocalStorage(): void }).saveDomComponentsToLocalStorage()
  store.setElement(target)
  await nextTick()
  return { store, service }
}

describe('style changes and undo history', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('records quick repeated style changes as one undo step', async () => {
    const { store, service } = await setup()
    service.handleVerticalPadding('pbx-py-1')
    service.handleVerticalPadding('pbx-py-2')
    service.handleVerticalPadding('pbx-py-4')
    vi.advanceTimersByTime(600)

    // the starting page + one step
    expect(LocalStorageManager.getHistory(KEY)).toHaveLength(2)
    expect(store.getHistoryIndex).toBe(1)
    expect(localStorage.getItem(KEY)).toContain('pbx-py-4')
  })

  it('saves a pending style change before undo, so undo removes only that change', async () => {
    const { store, service } = await setup()
    service.handleVerticalPadding('pbx-py-4')
    void service.undo()

    const history = LocalStorageManager.getHistory(KEY)
    expect(history).toHaveLength(2)
    expect(JSON.stringify(history[1])).toContain('pbx-py-4')
    expect(store.getHistoryIndex).toBe(0)
  })

  it('does not record anything when a control only reads the current style', async () => {
    const { service } = await setup()
    service.handleVerticalPadding(undefined)
    vi.advanceTimersByTime(600)
    expect(LocalStorageManager.getHistory(KEY)).toHaveLength(0)
  })
})
