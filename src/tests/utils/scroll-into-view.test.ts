// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'
import { scrollToMiddle } from '../../utils/scroll-into-view'

it('scrolls the list, and never a box with a hidden overflow', () => {
  document.body.innerHTML = `
    <div id="window" style="overflow-y: hidden">
      <h2>Products</h2>
      <div id="list" style="overflow-y: auto"><div id="short" style="overflow-y: auto"><input id="field" /></div></div>
    </div>`
  const sized = (id: string, clientHeight: number, scrollHeight: number) => {
    const box = document.getElementById(id) as HTMLElement
    Object.defineProperties(box, {
      clientHeight: { value: clientHeight },
      scrollHeight: { value: scrollHeight },
    })
    box.scrollTo = vi.fn() as unknown as typeof box.scrollTo
    return box
  }
  const frame = sized('window', 500, 900)
  const list = sized('list', 400, 2000)
  const short = sized('short', 300, 300)
  const field = document.getElementById('field') as HTMLElement
  field.getBoundingClientRect = () => ({ top: 1000, height: 40 }) as DOMRect
  list.getBoundingClientRect = () => ({ top: 100, height: 400 }) as DOMRect

  scrollToMiddle(field)

  expect(list.scrollTo).toHaveBeenCalledWith({ top: 720, behavior: 'smooth' })
  expect(frame.scrollTo).not.toHaveBeenCalled()
  expect(short.scrollTo).not.toHaveBeenCalled()
})
