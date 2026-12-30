/**
 * Brings the element to the middle of the lists it is in. The browser's own scrollIntoView also moves
 * boxes with a hidden overflow, and then the title of a window slides away and nobody can get it back.
 */
export function scrollToMiddle(element: HTMLElement): void {
  for (let box = element.parentElement; box; box = box.parentElement) {
    const canScroll = /auto|scroll/.test(getComputedStyle(box).overflowY)
    if (!canScroll || box.scrollHeight <= box.clientHeight) continue

    const inBox = element.getBoundingClientRect()
    const around = box.getBoundingClientRect()
    const top = inBox.top - around.top - (box.clientHeight - inBox.height) / 2
    box.scrollTo?.({ top: box.scrollTop + top, behavior: 'smooth' })
    // Its place on the screen is only known again after the scrolling, so one list is enough.
    return
  }
}
