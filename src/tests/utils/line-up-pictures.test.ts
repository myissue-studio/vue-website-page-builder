// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import {
  findUnevenPictureRow,
  findUnevenPictureRows,
  lineUpPictureRow,
} from '../../utils/builder/line-up-pictures'

function page(pictures: string[], more = '', cell = 'pbx-flex-1 pbx-py-2') {
  const section = document.createElement('section')
  section.innerHTML = `<div class="pbx-grid pbx-grid-cols-3">${pictures
    .map(
      (name) => `<div class="${cell}"> <img class="pbx-w-full ${name}" src="a.jpg">${more} </div>`,
    )
    .join('')}</div>`
  return section
}

describe('line up pictures', () => {
  it('takes away only the space the other pictures do not have', () => {
    const section = page(['pbx-mt-4', 'pbx-mt-4 pbx-my-32 pbx-rounded-full', 'pbx-mt-4 pbx-mx-5'])
    const picture = section.querySelectorAll('img')[1]
    const row = findUnevenPictureRow(picture)
    expect(row).toBe(section.firstElementChild)
    expect(lineUpPictureRow(row!)).toBe(true)
    expect(section.innerHTML).toBe(
      page(['pbx-mt-4', 'pbx-mt-4 pbx-rounded-full', 'pbx-mt-4']).innerHTML,
    )
    expect(findUnevenPictureRow(picture)).toBeNull()
  })

  it('also looks at the box of a picture, and finds the row from its section', () => {
    const section = page(['', ''])
    section.querySelector('.pbx-flex-1')!.classList.add('pbx-pt-20')
    expect(findUnevenPictureRows(section)).toHaveLength(1)
    lineUpPictureRow(findUnevenPictureRow(section)!)
    expect(section.innerHTML).not.toContain('pbx-pt-20')
    expect(section.innerHTML).toContain('pbx-py-2')
  })

  it('leaves all other rows as they are', () => {
    for (const section of [
      page(['', '']),
      page(['pbx-mt-32']),
      page(['pbx-mt-32', ''], '<p>Text</p>'),
      page(['lg:pbx-my-20', '']),
    ]) {
      expect(findUnevenPictureRows(section)).toHaveLength(0)
    }
    expect(findUnevenPictureRow(null)).toBeNull()
  })
})
