import ProductCard from './ProductCard.jsx'

export default function ProductList({ products }) {
  return (
    <section className="results-section" aria-labelledby="results-heading">
      <div className="results-header">
        <h2 id="results-heading">Search results</h2>
        <span data-testid="results-count">{products.length} {products.length === 1 ? 'product' : 'products'}</span>
      </div>
      <div className="product-grid" data-testid="product-list">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  )
}
