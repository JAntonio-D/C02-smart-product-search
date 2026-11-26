import { products } from '../data/products.js'

const normalize = (value) => String(value ?? '').trim().toLowerCase()

function matchesSearch(product, searchTerm) {
  const term = normalize(searchTerm)
  if (!term) return true
  return product.name.toLowerCase().includes(term) || product.category.toLowerCase().includes(term)
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(resolve, ms)
    const onAbort = () => {
      window.clearTimeout(timer)
      reject(new DOMException('Request cancelled', 'AbortError'))
    }
    if (signal?.aborted) {
      onAbort()
      return
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

export async function searchProducts(searchTerm = '', category = 'All', options = {}) {
  const termLength = normalize(searchTerm).length
  const latency = 380 + (termLength % 3) * 180
  await wait(latency, options.signal)

  return products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category
    return matchesCategory && matchesSearch(product, searchTerm)
  })
}

export async function getProductSuggestions(searchTerm = '', options = {}) {
  const term = normalize(searchTerm)
  if (!term) return []

  await wait(280 + (term.length % 2) * 160, options.signal)

  return products.filter((product) =>
    normalize(product.name).includes(term) || normalize(product.category).includes(term),
  )
}
