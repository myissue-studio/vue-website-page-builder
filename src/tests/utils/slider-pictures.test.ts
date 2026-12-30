// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { moveSlide, orderSlides, readSliderPictures } from '../../utils/builder/slider-pictures'

const makeTrack = () => {
  const track = document.createElement('div')
  track.innerHTML =
    '<div><a href="/a"><img src="a.jpg"></a></div><div><img src="b.jpg"></div><div><img src="c.jpg"></div><div data-isl-clone><img src="a.jpg"></div>'
  return track
}
const sources = (track: Element) =>
  Array.from(track.querySelectorAll('img')).map((img) => img.getAttribute('src'))
const makeSlide = () => {
  const slide = document.createElement('div')
  slide.innerHTML = '<img src="new.jpg">'
  return slide
}

describe('slider pictures', () => {
  it('leaves out the copies of a looping slider', () => {
    expect(readSliderPictures(makeTrack()).map((slide) => slide.src)).toEqual([
      'a.jpg',
      'b.jpg',
      'c.jpg',
    ])
  })

  it('moves, removes and adds, and a slide keeps its link', () => {
    const track = makeTrack()
    let slides = readSliderPictures(track)
    track.querySelector('[data-isl-clone]')?.remove()
    slides = moveSlide(slides, 0, 2).filter((slide) => slide.src !== 'b.jpg')
    slides.push({ key: 9, from: null, src: '' })
    orderSlides(track, slides, makeSlide)
    expect(sources(track)).toEqual(['c.jpg', 'a.jpg', 'new.jpg'])
    expect(track.children[1].querySelector('a')?.getAttribute('href')).toBe('/a')
  })

  it('does not move a slide out of the list', () => {
    const slides = readSliderPictures(makeTrack())
    expect(moveSlide(slides, 0, -1)).toBe(slides)
    expect(moveSlide(slides, 2, 3)).toBe(slides)
  })
})
