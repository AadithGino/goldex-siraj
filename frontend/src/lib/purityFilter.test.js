import { describe, expect, it } from 'vitest'
import {
  BROWSE_PURITIES,
  normalizePurityParam,
  productMatchesPurities,
  shopAllWithPurity,
} from './purityFilter'

describe('purityFilter', () => {
  it('excludes 14k from browse purities', () => {
    expect(BROWSE_PURITIES).toEqual(['18k', '21k', '22k', '24k'])
    expect(BROWSE_PURITIES).not.toContain('14k')
  })

  it('normalizes known browse purities only', () => {
    expect(normalizePurityParam('22K')).toBe('22k')
    expect(normalizePurityParam('14k')).toBe(null)
    expect(normalizePurityParam('')).toBe(null)
    expect(normalizePurityParam('platinum')).toBe(null)
  })

  it('builds shop-all URLs with purity applied', () => {
    expect(shopAllWithPurity('22k')).toBe('/search?purity=22k')
    expect(shopAllWithPurity('all')).toBe('/search')
    expect(shopAllWithPurity(null)).toBe('/search')
  })

  it('matches product purity or variant purity', () => {
    expect(productMatchesPurities({ purity: '24k' }, ['24k'])).toBe(true)
    expect(productMatchesPurities({ purity: '18k', product_variants: [{ purity: '21k' }] }, ['21k'])).toBe(true)
    expect(productMatchesPurities({ purity: '18k', product_variants: [{ purity: '18k' }] }, ['24k'])).toBe(false)
  })
})
