// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { buildProductSectionHtml } from '../../utils/builder/product-section-html'
import {
  applyProductSectionOptionsToElement,
  findElementByBuilderClass,
  parseProductSectionFromElement,
  PRODUCT_CONTENT_HIDDEN_ATTR,
} from '../../utils/builder/product-section-options'
import type { PageBuilderProduct } from '../../types'

describe('buildProductSectionHtml', () => {
  const sample: PageBuilderProduct[] = [
    {
      id: 'p1',
      title: 'Test Product',
      price: '$10',
      compareAtPrice: '$15',
      badge: 'Sale',
      description: 'Short description',
      image: 'https://example.com/a.jpg',
      url: '/p1',
      buttonText: 'Buy',
    },
  ]

  it('makes square buttons when rounded buttons are off, also after a change', () => {
    const build = (roundedButtons: boolean) =>
      buildProductSectionHtml(sample, 'grid-3', 'Products', { buttonStyle: 'button', roundedButtons })
    expect(build(true)).toContain('rounded-full')
    expect(build(false)).toContain('rounded-none')
    expect(build(false)).not.toContain('rounded-full')

    const wrap = document.createElement('div')
    wrap.innerHTML = build(true)
    const section = wrap.querySelector('section') as HTMLElement
    applyProductSectionOptionsToElement(section, {
      ...parseProductSectionFromElement(section),
      roundedButtons: false,
    })
    expect(section.querySelector('.pbx-product-card-cta-link')?.className).toContain(
      'pbx-rounded-none',
    )
  })

  it('renders wrapper divs with typography classes for each product field', () => {
    const html = buildProductSectionHtml(sample, 'grid-3')
    expect(html).toContain('data-pbx-product-section="true"')
    expect(html).toContain('data-pbx-product-id="p1"')
    expect(html).toContain('data-pbx-product-card-design="classic"')
    expect(html).toContain('product-card-design-classic')
    expect(html).toContain('product-card-title text-lg font-semibold text-gray-900')
    expect(html).toContain('product-card-description text-sm text-gray-600')
    expect(html).toContain('product-card-badge text-xs')
    expect(html).toContain('product-card-price text-2xl font-semibold text-gray-900')
    expect(html).toContain('product-card-compare text-sm line-through')
    expect(html).toContain('product-card-footer mt-auto')
    expect(html).toContain('product-card-meta flex flex-col flex-1')
    expect(html).toContain('items-stretch')
    expect(html).not.toContain('<p class="font-semibold">')
    expect(html).toContain('Test Product')
    expect(html).toContain('$10')
    expect(html).toContain('href="/p1"')
    expect(html).toContain('Buy')
  })

  it('omits price when not provided', () => {
    const html = buildProductSectionHtml([{ id: 'x', title: 'No price' }], 'grid-2')
    expect(html).toContain('No price')
    expect(html).not.toContain('product-card-price')
  })

  it('escapes HTML in product text', () => {
    const html = buildProductSectionHtml(
      [{ id: 'x', title: '<script>alert(1)</script>' }],
      'grid-3',
    )
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('applies bordered card style and rounded images', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      cardStyle: 'bordered',
      roundedImages: true,
    })
    expect(html).toContain('rounded-2xl border border-solid border-gray-200')
    expect(html).toContain('rounded-xl overflow-hidden')
    expect(html).toContain('data-pbx-product-layout="grid-3"')
    expect(html).toContain('data-pbx-product-grid="true"')
    expect(html).toContain('data-pbx-product-card-design="classic"')
    expect(html).toContain('product-card-design-classic')
  })

  it('applies modern card design typography', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      cardDesign: 'modern',
    })
    expect(html).toContain('data-pbx-product-card-design="modern"')
    expect(html).toContain('product-card-design-modern')
    expect(html).toContain('product-card-title text-xl font-bold tracking-tight')
    expect(html).toContain('product-card-price text-xl font-bold')
  })

  it('applies minimal card design typography', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      cardDesign: 'minimal',
    })
    expect(html).toContain('data-pbx-product-card-design="minimal"')
    expect(html).toContain('product-card-design-minimal')
    expect(html).toContain('product-card-title text-base font-medium')
    expect(html).toContain('product-card-price text-base font-medium')
  })

  it('has editorial and bold designs with sharp corners', () => {
    const editorial = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      cardDesign: 'editorial',
      cardStyle: 'bordered',
    })
    expect(editorial).toContain('data-pbx-product-card-design="editorial"')
    expect(editorial).toContain('product-card-title text-2xl font-normal')
    expect(editorial).toContain('rounded-none border')
    expect(editorial).not.toContain('rounded-2xl')
    const bold = buildProductSectionHtml(sample, 'grid-3', 'Products', { cardDesign: 'bold' })
    expect(bold).toContain('product-card-design-bold')
    expect(bold).toContain('product-card-title text-xl font-extrabold uppercase')
    expect(buildProductSectionHtml(sample, 'grid-3', 'P', { cardDesign: 'toString' })).toContain(
      'data-pbx-product-card-design="classic"',
    )
  })

  it('keeps tall photos when other settings change', () => {
    const withPhoto = [{ ...sample[0], image: '/a.jpg' }]
    expect(buildProductSectionHtml(withPhoto, 'grid-2')).toContain('aspect-square')
    const holder = document.createElement('div')
    holder.innerHTML = buildProductSectionHtml(withPhoto, 'grid-2', 'Products', {
      imageShape: 'tall',
    })
    const section = holder.firstElementChild as HTMLElement
    expect(section.innerHTML).toContain('aspect-[3/4]')
    const options = parseProductSectionFromElement(section)
    expect(options.imageShape).toBe('tall')
    applyProductSectionOptionsToElement(section, { ...options, cardDesign: 'editorial' })
    expect(section.querySelector('img')?.className).toContain('aspect-[3/4]')
    section.removeAttribute('data-pbx-product-image-shape')
    expect(parseProductSectionFromElement(section).imageShape).toBe('square')
  })

  it('uses two columns on mobile when mobileColumns is 2', () => {
    const html = buildProductSectionHtml(sample, 'grid-4', 'Products', {
      mobileColumns: 2,
    })
    expect(html).toContain('grid-cols-2 sm:grid-cols-2 lg:grid-cols-4')
    expect(html).toContain('data-pbx-product-mobile-cols="2"')
  })

  it('uses six columns at large breakpoints for grid-6 layout', () => {
    const html = buildProductSectionHtml(sample, 'grid-6')
    expect(html).toContain('lg:grid-cols-6')
    expect(html).not.toContain('md:grid-cols-3')
    expect(html).toContain('data-pbx-product-layout="grid-6"')
  })

  it('adds target="_blank" to product links when openInNewTab is true', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      openInNewTab: true,
    })
    expect(html).toContain('data-pbx-product-open-in-new-tab="true"')
    expect(html).toContain('target="_blank" rel="noopener noreferrer"')
    expect(html.match(/target="_blank"/g)?.length).toBe(3)
  })

  it('omits target="_blank" when openInNewTab is false', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      openInNewTab: false,
    })
    expect(html).toContain('data-pbx-product-open-in-new-tab="false"')
    expect(html).not.toContain('target="_blank"')
  })

  it('hides price row when hidePrice is true', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      hidePrice: true,
    })
    expect(html).toContain('data-pbx-product-hide-price="true"')
    expect(html).toContain('data-pbx-product-content-hidden="true"')
    expect(html).toContain('product-card-price-row flex flex-wrap items-baseline gap-2 pt-2 hidden')
    expect(html).toContain('$10')
  })

  it('hides image when hideImage is true', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      hideImage: true,
    })
    expect(html).toContain('data-pbx-product-hide-image="true"')
    expect(html).toContain('data-pbx-product-content-hidden="true"')
    expect(html).toContain('product-card-image shrink-0 hidden')
    expect(html).toContain('https://example.com/a.jpg')
  })

  it('hides CTA when hideButton is true', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      hideButton: true,
    })
    expect(html).toContain('data-pbx-product-hide-button="true"')
    expect(html).toContain('data-pbx-product-content-hidden="true"')
    expect(html).toContain(
      'product-card-cta text-sm font-semibold text-myPrimaryLinkColor pt-3 hidden',
    )
    expect(html).toContain('Buy')
  })

  it('disables product links when hideLinks is true while preserving original URL data', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      hideLinks: true,
    })
    expect(html).toContain('data-pbx-product-hide-links="true"')
    expect(html).toContain('data-pbx-href="/p1"')
    expect(/\shref="\/p1"/.test(html)).toBe(false)
  })

  it('applyProductSectionOptionsToElement hides price rows even when they use flex', () => {
    const html = buildProductSectionHtml(sample, 'grid-3', 'Products', {
      hidePrice: false,
    })
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const section = doc.querySelector('section') as HTMLElement
    // Simulate canvas-prefixed classes (flex + price row) as in the live builder.
    section.querySelectorAll('[class*="product-card-price-row"]').forEach((node) => {
      if (!(node instanceof HTMLElement)) return
      node.className =
        'pbx-product-card-price-row pbx-flex pbx-flex-wrap pbx-items-baseline pbx-gap-2 pbx-pt-2'
    })
    section.querySelectorAll('[class*="product-card-image"]').forEach((node) => {
      if (!(node instanceof HTMLElement)) return
      node.className = 'pbx-product-card-image pbx-shrink-0'
    })
    section.querySelectorAll('[data-pbx-product-id]').forEach((node) => {
      if (!(node instanceof HTMLElement)) return
      node.className = 'pbx-product-card pbx-product-card-design-classic'
    })

    applyProductSectionOptionsToElement(section, {
      layout: 'grid-3',
      hidePrice: true,
      hideImage: false,
      hideButton: false,
      hideLinks: false,
    })

    const priceRow = findElementByBuilderClass(section, 'product-card-price-row')
    expect(priceRow).not.toBeNull()
    expect(priceRow!.getAttribute(PRODUCT_CONTENT_HIDDEN_ATTR)).toBe('true')
    expect(priceRow!.classList.contains('pbx-hidden')).toBe(true)
    expect(section.getAttribute('data-pbx-product-hide-price')).toBe('true')
  })
})
