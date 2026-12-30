// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
import ProductPickerPanel from '../../Components/PageBuilder/ProductPicker/ProductPickerPanel.vue'
import { setBuilderInstance } from '../../composables/usePageBuilder'
import type { PageBuilderProduct } from '../../types'

async function mountProductPicker(products: PageBuilderProduct[], showSampleCatalogBanner = false) {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const app = createApp(
    defineComponent({
      render() {
        return h(ProductPickerPanel, { products, showSampleCatalogBanner })
      },
    }),
  )

  app.mount(container)
  await nextTick()

  return {
    app,
    container,
    unmount() {
      app.unmount()
      container.remove()
    },
  }
}

describe('ProductPickerPanel regressions', () => {
  beforeEach(() => {
    setBuilderInstance({
      insertProducts: vi.fn().mockResolvedValue(undefined),
    } as never)
  })

  it('always shows product section settings groups, even with minimal product data', async () => {
    const minimalProducts: PageBuilderProduct[] = [{ id: 'p1', title: 'Minimal product' }]

    const mounted = await mountProductPicker(minimalProducts)
    const text = mounted.container.textContent || ''

    expect(text).toContain('Card content')
    expect(text).toContain('Hide prices')
    expect(text).toContain('Hide buy button')
    expect(text).toContain('Product links')
    expect(text).toContain('Open in new tab')
    expect(text).toContain('Product images')
    expect(text).toContain('Hide images')
    expect(text).toContain('Rounded images')

    mounted.unmount()
  })

  it('renders selected-product editable fields after selecting a product', async () => {
    const products: PageBuilderProduct[] = [
      {
        id: 'p2',
        title: 'Selectable Product',
        image: 'https://example.com/product.jpg',
      },
    ]

    const mounted = await mountProductPicker(products)

    const productCards = mounted.container.querySelectorAll('button.pbx-group[aria-pressed]')
    expect(productCards.length).toBeGreaterThan(0)
    ;(productCards[0] as HTMLButtonElement).click()
    await nextTick()
    await nextTick()

    expect(mounted.container.querySelector('#pbx-selected-product-0-title')).not.toBeNull()
    expect(mounted.container.querySelector('#pbx-selected-product-0-description')).not.toBeNull()
    expect(mounted.container.querySelector('#pbx-selected-product-0-old-price')).not.toBeNull()
    expect(mounted.container.querySelector('#pbx-selected-product-0-tag')).not.toBeNull()

    // These are conditional in the UI and should be present by default.
    const newPriceField = mounted.container.querySelector('#pbx-selected-product-0-new-price')
    const buttonTextField = mounted.container.querySelector('#pbx-selected-product-0-button-text')
    expect(newPriceField || buttonTextField).not.toBeNull()

    mounted.unmount()
  })

  it('requires link by default and shows hide-links toggle in settings', async () => {
    const products: PageBuilderProduct[] = [
      {
        id: 'p3',
        title: 'No Link Product',
      },
    ]

    const mounted = await mountProductPicker(products)

    const productCards = mounted.container.querySelectorAll('button.pbx-group[aria-pressed]')
    expect(productCards.length).toBeGreaterThan(0)
    ;(productCards[0] as HTMLButtonElement).click()
    await nextTick()

    expect(mounted.container.querySelector('#pbx-selected-product-0-url')).not.toBeNull()
    expect(mounted.container.textContent || '').toContain('Link is required')

    expect(mounted.container.textContent || '').toContain('Hide product links')

    mounted.unmount()
  })

  it('asks for an own title and picture when a sample product is chosen, but not for a real one', async () => {
    const products: PageBuilderProduct[] = [
      {
        id: 'sample-product-01',
        title: 'Sample Product 01',
        image: 'https://example.com/sample.jpg',
      },
    ]

    for (const isSample of [true, false]) {
      const mounted = await mountProductPicker(products, isSample)
      const card = mounted.container.querySelector('button.pbx-group[aria-pressed]')
      ;(card as HTMLButtonElement).click()
      await nextTick()

      const title = mounted.container.querySelector('#pbx-selected-product-0-title')
      expect((title as HTMLInputElement).value).toBe(isSample ? '' : 'Sample Product 01')
      expect(mounted.container.querySelector('#pbx-selected-product-0-image') !== null).toBe(
        isSample,
      )

      mounted.unmount()
    }
  })

  it('gives an image of a custom media library to the product, not to the page', async () => {
    const service = { insertProducts: vi.fn() } as {
      insertProducts: unknown
      onImageChosen?: ((image: { src: string }) => void) | null
    }
    setBuilderInstance(service as never)
    const mounted = await mountProductPicker(
      [{ id: 'sample-product-01', title: 'Sample', image: 'https://example.com/sample.jpg' }],
      true,
    )
    ;(
      mounted.container.querySelector('button.pbx-group[aria-pressed]') as HTMLButtonElement
    ).click()
    await nextTick()
    ;(mounted.container.querySelector('#pbx-selected-product-0-image') as HTMLButtonElement).click()
    service.onImageChosen?.({ src: 'https://example.com/own.jpg' })
    await nextTick()

    expect(mounted.container.querySelector('#pbx-selected-product-0-image')).toBeNull()
    expect(mounted.container.innerHTML).toContain('https://example.com/own.jpg')
    expect(service.onImageChosen).toBeNull()

    mounted.unmount()
  })
})
