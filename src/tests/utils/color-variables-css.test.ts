// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import {
  applyPageBuilderBrandColor,
  applyPageBuilderButtonColor,
  clearPageBuilderBrandColor,
  clearPageBuilderButtonColor,
  getPageBuilderColorVariablesCss,
} from '../../utils/builder/apply-brand-color'

describe('getPageBuilderColorVariablesCss', () => {
  afterEach(() => {
    clearPageBuilderBrandColor()
    clearPageBuilderButtonColor()
  })

  it('is empty when no colors are set', () => {
    expect(getPageBuilderColorVariablesCss()).toBe('')
  })

  it('returns the applied brand and button colors for the preview iframe', () => {
    applyPageBuilderBrandColor('#112233')
    applyPageBuilderButtonColor('#044335')
    const css = getPageBuilderColorVariablesCss()
    expect(css).toContain('--pbx-brand-color-rgb: 17 34 51;')
    expect(css).toContain('--pbx-button-color-rgb: 4 67 53;')
  })
})
