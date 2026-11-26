import { useEffect, useState } from 'react'
import FilterBar from './components/FilterBar.jsx'
import ProductList from './components/ProductList.jsx'
import SearchBar from './components/SearchBar.jsx'
import SearchSuggestions from './components/SearchSuggestions.jsx'
import { searchProducts } from './services/products.js'
import './App.css'

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [products, setProducts] = useState([])

  useEffect(() => {
    searchProducts(searchTerm, activeCategory)
      .then((results) => setProducts(results))
      .catch((error) => console.error(error))
  }, [searchTerm, activeCategory])

  function handleSearchChange(value) {
    setSearchTerm(value)
  }


  function handleCategoryChange(category) {
    setActiveCategory(category)
  }


  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand" aria-label="ShopSmart home">
          <span className="bag-icon" aria-hidden="true">▣</span>
          <span>ShopSmart</span>
        </div>
        <a className="nav-link" href="#results-heading">Products</a>
      </header>

      <main>
        <section className="search-section" aria-labelledby="search-heading">
          <h1 id="search-heading">Find your next favorite product</h1>
          <p className="subtitle">Search, explore and filter our products.</p>
          <div className="autocomplete-area">
            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={handleSearchChange}
            />
            <SearchSuggestions/>
          </div>
          <FilterBar activeCategory={activeCategory} onCategoryChange={handleCategoryChange} />
        </section>

        <ProductList products={products} />
      </main>
    </div>
  )
}

export default App
