// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'
import BaseModal from '../../Components/Modals/BaseModal.vue'

const pressEscape = () =>
  document.body.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
  )

let unmount: (() => void) | null = null

function mountTwoModals() {
  const outerOpen = ref(true)
  const innerOpen = ref(false)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const app = createApp(
    defineComponent({
      render: () => [
        h(BaseModal, {
          title: 'Outer',
          showModalBuilder: outerOpen.value,
          onCloseMainModalBuilder: () => (outerOpen.value = false),
        }),
        h(BaseModal, {
          title: 'Inner',
          showModalBuilder: innerOpen.value,
          onCloseMainModalBuilder: () => (innerOpen.value = false),
        }),
      ],
    }),
  )
  app.mount(container)
  unmount = () => {
    app.unmount()
    container.remove()
  }
  return { outerOpen, innerOpen }
}

afterEach(() => {
  unmount?.()
  unmount = null
})

describe('modals close with Escape', () => {
  it('closes only the modal on top', async () => {
    const { outerOpen, innerOpen } = mountTwoModals()
    innerOpen.value = true
    await nextTick()

    pressEscape()
    await nextTick()
    expect([outerOpen.value, innerOpen.value]).toEqual([true, false])

    pressEscape()
    await nextTick()
    expect(outerOpen.value).toBe(false)
  })

  it('reaches the host app only when no page builder modal is open', async () => {
    const hostHandler = vi.fn()
    document.addEventListener('keydown', hostHandler)
    mountTwoModals()

    pressEscape()
    await nextTick()
    expect(hostHandler).not.toHaveBeenCalled()

    pressEscape()
    expect(hostHandler).toHaveBeenCalledTimes(1)
    document.removeEventListener('keydown', hostHandler)
  })

  it('stops listening after unmount', () => {
    const { outerOpen } = mountTwoModals()
    unmount?.()
    unmount = null
    pressEscape()
    expect(outerOpen.value).toBe(true)
  })
})
