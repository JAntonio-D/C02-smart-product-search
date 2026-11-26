import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App.jsx'
import * as productService from '../src/services/products.js'

vi.mock('../src/services/products.js', async () => {
  const actual = await vi.importActual('../src/services/products.js')
  return { ...actual }
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('main search challenge', () => {
  it('loads all products when the search input is empty', async () => {
    const products = [
      { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 89.99 },
    ]
    const spy = vi.spyOn(productService, 'searchProducts').mockResolvedValue(products)

    render(<App />)

    expect(spy.mock.calls[0].slice(0, 2)).toEqual(['', 'All'])
    expect(await screen.findByText('Wireless Headphones')).toBeInTheDocument()
  })

  it('only searches typed text when the Search button is submitted', async () => {
    const spy = vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'head' } })
    expect(spy).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(spy).toHaveBeenCalledTimes(2)
    expect(spy.mock.calls[1].slice(0, 2)).toEqual(['head', 'All'])
  })

  it('applies category changes to the last submitted term, not current input text', () => {
    const spy = vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    render(<App />)

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search products' }), {
      target: { value: 'head' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search products' }), {
      target: { value: 'keyboard' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Gaming' }))

    expect(spy.mock.calls[spy.mock.calls.length - 1].slice(0, 2)).toEqual(['head', 'Gaming'])
  })

  it('submits the current term with the selected category', () => {
    const spy = vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Gaming' }))
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    expect(spy.mock.calls[spy.mock.calls.length - 1].slice(0, 2)).toEqual(['', 'Gaming'])
  })

  it('keeps displayed results when the input is cleared without submitting', async () => {
    const products = [
      { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 89.99 },
    ]
    const spy = vi.spyOn(productService, 'searchProducts').mockResolvedValue(products)
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'head' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByText('Wireless Headphones')).toBeInTheDocument()
    const callCount = spy.mock.calls.length
    fireEvent.change(input, { target: { value: '' } })

    expect(spy).toHaveBeenCalledTimes(callCount)
    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument()
  })

  it('shows the newest submitted result when an older request resolves later', async () => {
    let resolveOld
    let resolveNew
    const spy = vi.spyOn(productService, 'searchProducts').mockImplementation((term) => {
      if (term === 'head') return new Promise((resolve) => { resolveOld = resolve })
      if (term === 'keyboard') return new Promise((resolve) => { resolveNew = resolve })
      return Promise.resolve([])
    })
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'head' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))
    fireEvent.change(input, { target: { value: 'keyboard' } })
    fireEvent.click(screen.getByRole('button', { name: 'Search' }))

    await act(async () => {
      resolveNew([{ id: 2, name: 'New Result', category: 'Gaming', price: 10 }])
    })
    await act(async () => {
      resolveOld([{ id: 1, name: 'Old Result', category: 'Electronics', price: 10 }])
    })

    expect(screen.getByText('New Result')).toBeInTheDocument()
    expect(screen.queryByText('Old Result')).not.toBeInTheDocument()
    expect(spy).toHaveBeenCalled()
  })
})

describe('autocomplete challenge', () => {
  it('does not render suggestions when the search input is empty', () => {
    render(<App />)

    expect(screen.queryByRole('listbox', { name: 'Search suggestions' })).not.toBeInTheDocument()
  })

  it('debounces suggestion requests for 300 ms and resets the timer while typing', async () => {
    vi.useFakeTimers()
    const searchSpy = vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    const suggestionsSpy = vi.spyOn(productService, 'getProductSuggestions').mockResolvedValue([])
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'h' } })
    await act(async () => { vi.advanceTimersByTime(200) })
    fireEvent.change(input, { target: { value: 'he' } })
    await act(async () => { vi.advanceTimersByTime(299) })

    expect(suggestionsSpy).not.toHaveBeenCalled()
    await act(async () => { vi.advanceTimersByTime(1) })

    expect(suggestionsSpy).toHaveBeenCalledTimes(1)
    expect(suggestionsSpy.mock.calls[0][0]).toBe('he')
    expect(searchSpy).toHaveBeenCalledTimes(1)
  })

  it('shows suggestion names and categories and a loading state', async () => {
    vi.useFakeTimers()
    let resolveSuggestions
    vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    vi.spyOn(productService, 'getProductSuggestions').mockImplementation(() =>
      new Promise((resolve) => { resolveSuggestions = resolve }),
    )
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'head' } })
    await act(async () => { vi.advanceTimersByTime(300) })

    expect(screen.getByRole('status')).toHaveTextContent(/loading/i)
    await act(async () => {
      resolveSuggestions([
        { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 89.99 },
      ])
    })

    const listbox = screen.getByRole('listbox', { name: 'Search suggestions' })
    expect(within(listbox).getByText('Wireless Headphones')).toBeInTheDocument()
    expect(within(listbox).getByText('Electronics')).toBeInTheDocument()
  })

  it('searches immediately when a suggestion is selected', async () => {
    vi.useFakeTimers()
    const product = { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 89.99 }
    const searchSpy = vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    vi.spyOn(productService, 'getProductSuggestions').mockResolvedValue([product])
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'head' } })
    await act(async () => {
      vi.advanceTimersByTime(300)
      await Promise.resolve()
    })
    fireEvent.click(screen.getByRole('button', { name: 'Gaming' }))
    const listbox = screen.getByRole('listbox', { name: 'Search suggestions' })
    const callsBeforeSelection = searchSpy.mock.calls.length
    fireEvent.click(within(listbox).getByRole('option'))

    expect(input).toHaveValue(product.name)
    expect(searchSpy).toHaveBeenCalledTimes(callsBeforeSelection + 1)
    expect(searchSpy.mock.calls[searchSpy.mock.calls.length - 1].slice(0, 2)).toEqual([
      product.name,
      'Gaming',
    ])
    expect(screen.queryByRole('listbox', { name: 'Search suggestions' })).not.toBeInTheDocument()

    await act(async () => { vi.advanceTimersByTime(300) })
    expect(searchSpy).toHaveBeenCalledTimes(callsBeforeSelection + 1)
  })

  it('shows a no-matches state after suggestion fetching completes', async () => {
    vi.useFakeTimers()
    vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    vi.spyOn(productService, 'getProductSuggestions').mockResolvedValue([])
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'not-a-product' } })
    await act(async () => {
      vi.advanceTimersByTime(300)
      await Promise.resolve()
    })

    expect(screen.getByText(/no matching suggestions/i)).toBeInTheDocument()
  })

  it('ignores stale suggestions and hides the dropdown when cleared', async () => {
    vi.useFakeTimers()
    let resolveOld
    let resolveNew
    vi.spyOn(productService, 'searchProducts').mockResolvedValue([])
    vi.spyOn(productService, 'getProductSuggestions').mockImplementation((term) => {
      if (term === 'h') return new Promise((resolve) => { resolveOld = resolve })
      if (term === 'he') return new Promise((resolve) => { resolveNew = resolve })
      return Promise.resolve([])
    })
    render(<App />)
    const input = screen.getByRole('searchbox', { name: 'Search products' })

    fireEvent.change(input, { target: { value: 'h' } })
    await act(async () => { vi.advanceTimersByTime(300) })
    fireEvent.change(input, { target: { value: 'he' } })
    await act(async () => { vi.advanceTimersByTime(300) })

    await act(async () => {
      resolveNew([{ id: 2, name: 'Headphone Stand', category: 'Accessories', price: 20 }])
    })
    await act(async () => {
      resolveOld([{ id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 80 }])
    })

    const listbox = screen.getByRole('listbox', { name: 'Search suggestions' })
    expect(within(listbox).getByText('Headphone Stand')).toBeInTheDocument()
    expect(within(listbox).queryByText('Wireless Headphones')).not.toBeInTheDocument()

    fireEvent.change(input, { target: { value: '' } })
    expect(screen.queryByRole('listbox', { name: 'Search suggestions' })).not.toBeInTheDocument()
  })
})
