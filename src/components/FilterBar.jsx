import { categories } from '../data/products.js'

export default function FilterBar({ activeCategory, onCategoryChange }) {
  return (
    <div className="filter-bar" aria-label="Product categories">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          aria-current={activeCategory === category ? 'true' : undefined}
          className={activeCategory === category ? 'filter-button active' : 'filter-button'}
          onClick={() => onCategoryChange(category)}
        >
          {category}
        </button>
      ))}
    </div>
  )
}
