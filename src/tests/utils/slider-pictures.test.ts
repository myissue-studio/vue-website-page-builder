// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import {
  moveSlide,
  orderSlides,
  readSliderPictures,
  goToSlide,
} from '../../utils/builder/slider-pictures'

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

  it('changes the picture of a slide that stays and of a new one', () => {
    const track = makeTrack()
    const slides = readSliderPictures(track)
    track.querySelector('[data-isl-clone]')?.remove()
    slides[0].src = 'other.jpg'
    slides.push({ key: 9, from: null, src: 'chosen.jpg' })
    orderSlides(track, slides, makeSlide)
    expect(sources(track)).toEqual(['other.jpg', 'b.jpg', 'c.jpg', 'chosen.jpg'])
    expect(track.children[0].querySelector('a')?.getAttribute('href')).toBe('/a')
  })

  it('does not move a slide out of the list', () => {
    const slides = readSliderPictures(makeTrack())
    expect(moveSlide(slides, 0, -1)).toBe(slides)
    expect(moveSlide(slides, 2, 3)).toBe(slides)
  })
})

describe('goToSlide', () => {
  it('clicks the number of the image, also when the image is out of view', () => {
    const slider = document.createElement('div')
    slider.innerHTML =
      '<div class="pbx-isl-t"><div><img></div><div><img></div><div><img></div></div><div class="pbx-isl-nums"><span></span><span></span><span></span></div>'
    const clicked: number[] = []
    slider
      .querySelectorAll('.pbx-isl-nums span')
      .forEach((number, i) => number.addEventListener('click', () => clicked.push(i)))
    goToSlide(slider, 2)
    expect(clicked).toEqual([2])
  })

  it('clicks the image itself in a slider without numbers', () => {
    const slider = document.createElement('div')
    slider.innerHTML = '<div class="pbx-isl-t"><div><img></div><div><img></div></div>'
    let clicks = 0
    slider.querySelectorAll('img')[1].addEventListener('click', () => clicks++)
    goToSlide(slider, 1)
    expect(clicks).toBe(1)
  })
})
