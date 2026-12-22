import { onBeforeUnmount, watch } from 'vue'

type CloseHandler = () => void

/** Open overlays, last opened on top. Escape only closes the top one. */
const openOverlays: CloseHandler[] = []

function handleKeydown(event: KeyboardEvent): void {
  const closeTopOverlay = openOverlays[openOverlays.length - 1]
  if (event.key !== 'Escape' || event.isComposing || !closeTopOverlay) return

  // Stop here, so a dialog of the host app that contains the page builder stays open.
  event.preventDefault()
  event.stopImmediatePropagation()
  closeTopOverlay()
}

export function useCloseOnEscape(isOpen: () => boolean, close: CloseHandler): void {
  const handler: CloseHandler = () => close()

  const remove = () => {
    const index = openOverlays.indexOf(handler)
    if (index === -1) return
    openOverlays.splice(index, 1)
    if (!openOverlays.length) window.removeEventListener('keydown', handleKeydown, true)
  }

  watch(
    isOpen,
    (open) => {
      if (typeof window === 'undefined') return
      remove()
      if (!open) return
      if (!openOverlays.length) window.addEventListener('keydown', handleKeydown, true)
      openOverlays.push(handler)
    },
    { immediate: true },
  )

  onBeforeUnmount(remove)
}
