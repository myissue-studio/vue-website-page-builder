/** Padding and margin. Not the ones for large screens, such as lg:pbx-my-20: those have no styles. */
const SPACE = /^-?pbx--?[mp][trblxyse]?-/

const spaces = (element: Element): string[] =>
  Array.from(element.classList).filter((name) => SPACE.test(name))

/**
 * Per picture the spacing that the others in the row don't have. Empty when they are in line, or
 * when the row has more than pictures: next to a text the space may be meant so.
 */
function extraSpaces(row: Element): Map<Element, string[]> {
  const extra = new Map<Element, string[]>()
  const cells = Array.from(row.children)
  if (!row.classList.contains('pbx-grid') || cells.length < 2) return extra

  const pictures = cells.map((cell) => {
    if (cell.tagName === 'IMG' || cell.textContent?.trim()) return null
    const found = cell.querySelectorAll('img')
    return found.length === 1 ? found[0] : null
  })
  if (pictures.some((picture) => picture === null)) return extra

  for (const elements of [cells, pictures as Element[]]) {
    const all = elements.map(spaces)
    const same = all.reduce((left, right) => left.filter((name) => right.includes(name)))
    elements.forEach((element, index) => {
      const own = all[index].filter((name) => !same.includes(name))
      if (own.length) extra.set(element, own)
    })
  }
  return extra
}

export const isPictureRowUneven = (row: Element): boolean => extraSpaces(row).size > 0

/** The row of pictures an element is in, or that is in the element. */
export function findUnevenPictureRow(element: Element | null | undefined): Element | null {
  const around = element?.closest('.pbx-grid')
  if (around && isPictureRowUneven(around)) return around
  return element ? (findUnevenPictureRows(element)[0] ?? null) : null
}

export const findUnevenPictureRows = (scope: Element): Element[] =>
  Array.from(scope.querySelectorAll('.pbx-grid')).filter(isPictureRowUneven)

/** Takes away only the space the other pictures don't have. */
export function lineUpPictureRow(row: Element): boolean {
  const extra = extraSpaces(row)
  extra.forEach((names, element) => element.classList.remove(...names))
  return extra.size > 0
}
