export default function ProductCard({ product }) {
  return (
    <article className="product-card">
      <div className="product-placeholder" aria-hidden="true">
        {product.category.slice(0, 1)}
      </div>
      <div className="product-card-body">
        <h3>{product.name}</h3>
        <p className="product-category">{product.category}</p>
        <p className="product-price">${product.price.toFixed(2)}</p>
        <button type="button" className="view-product-button">View product</button>
      </div>
    </article>
  )
}
