export default function SearchBar({ searchTerm, onSearchChange, onSearchSubmit }) {
  return (
    <form
      className="search-box"
      onSubmit={(event) => {
        event.preventDefault()
        onSearchSubmit()
      }}
    >
      <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="search"
        data-testid="search-input"
        aria-label="Search products"
        placeholder="Search products"
        value={searchTerm}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <button className="search-submit" type="submit">Search</button>
    </form>
  )
}
