import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App.jsx'

vi.mock('../src/services/products.js', () => ({
  searchProducts: vi.fn(() => Promise.resolve([])),
  getProductSuggestions: vi.fn(() => Promise.resolve([])),
}))

describe('starter challenge behavior', () => {
  it('renders preserved search and product interface attributes', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Find your next favorite product' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search products' })).toHaveAttribute('data-testid', 'search-input')
    expect(screen.getByTestId('product-list')).toBeInTheDocument()
  })

  it('renders category controls with aria-current support', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-current', 'true')
  })
})
