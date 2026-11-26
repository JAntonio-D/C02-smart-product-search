import { describe, expect, it } from 'vitest'
import { products } from '../src/data/products.js'
import { getProductSuggestions, searchProducts } from '../src/services/products.js'

describe('simulated product services', () => {
  it('searches independently by name and category', async () => {
    const results = await searchProducts('head', 'All')
    expect(results.some((product) => product.name === 'Wireless Headphones')).toBe(true)

    const categoryResults = await searchProducts('', 'Gaming')
    expect(categoryResults.length).toBeGreaterThan(0)
    expect(categoryResults.every((product) => product.category === 'Gaming')).toBe(true)
  })

  it('returns predictable no-match and suggestion results', async () => {
    expect(await searchProducts('zzzz-no-match')).toEqual([])
    expect(await getProductSuggestions('head')).toEqual(
      expect.arrayContaining([expect.objectContaining({ name: 'Wireless Headphones', category: 'Electronics' })]),
    )
  })

  it('provides a realistic catalog and cancellable operations', async () => {
    expect(products.length).toBeGreaterThanOrEqual(12)
    const controller = new AbortController()
    const pending = getProductSuggestions('head', { signal: controller.signal })
    controller.abort()
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' })
  })
})
