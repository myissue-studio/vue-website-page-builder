/** The pictures of an image slider as the settings window shows them. */
export interface SliderPicture {
  key: number
  /** Where it is in the slider now. Null for a picture that is new. */
  from: number | null
  src: string
}

export const FEWEST_SLIDER_IMAGES = 2
export const MOST_SLIDER_IMAGES = 6

export function readSliderPictures(track: ParentNode & Element): SliderPicture[] {
  return Array.from(track.children)
    .filter((slide) => !slide.hasAttribute('data-isl-clone'))
    .map((slide, index) => ({
      key: index,
      from: index,
      src: slide.querySelector('img')?.getAttribute('src') ?? '',
    }))
}

export function moveSlide(slides: SliderPicture[], from: number, to: number): SliderPicture[] {
  if (to < 0 || to >= slides.length) return slides
  const next = [...slides]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

/** Puts the slides of the track in this order, with their pictures. What is not in the list goes away. */
export function orderSlides(
  track: Element,
  slides: SliderPicture[],
  makeSlide: (index: number) => Element,
): void {
  const now = Array.from(track.children)
  track.replaceChildren(
    ...slides.map((slide, index) =>
      slide.from === null ? makeSlide(index) : (now[slide.from] ?? makeSlide(index)),
    ),
  )
  slides.forEach(({ src }, index) => {
    const img = track.children[index]?.querySelector('img')
    if (img && src && img.getAttribute('src') !== src) img.setAttribute('src', src)
  })
}

/** Shows this image of the slider and selects it, like a click on its number. */
export function goToSlide(container: Element, index: number): void {
  const number = container.querySelectorAll<HTMLElement>('.pbx-isl-nums span')[index]
  if (number) number.click()
  else container.querySelector('.pbx-isl-t')?.children[index]?.querySelector('img')?.click()
}
