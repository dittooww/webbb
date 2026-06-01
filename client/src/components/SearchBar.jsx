import { useState, useRef, useEffect } from 'react'
import { useDebounce } from '../hooks/useDebounce'

function SearchBar({ onSearch, placeholder = 'Search songs or artists...', initialValue = '' }) {
  const [query, setQuery] = useState(initialValue)
  const inputRef = useRef(null)
  const debouncedQuery = useDebounce(query, 300)

  // Trigger search when debounced value changes
  useEffect(() => {
    onSearch(debouncedQuery)
  }, [debouncedQuery]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleClear = () => {
    setQuery('')
    onSearch('')
    inputRef.current?.focus()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSearch(query)
  }

  return (
    <form
      id="search-form"
      onSubmit={handleSubmit}
      className="w-full"
      role="search"
      aria-label="Search songs"
    >
      <div className="relative group">
        {/* Search icon */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            className="w-5 h-5 text-surface-500 group-focus-within:text-primary-400 transition-colors duration-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Input */}
        <input
          id="search-input"
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="input-field pl-14 pr-12 h-14 text-base rounded-full shadow-xl shadow-black/20"
          aria-label={placeholder}
          autoComplete="off"
          spellCheck="false"
          maxLength={100}
        />

        {/* Clear button */}
        {query && (
          <button
            id="search-clear-btn"
            type="button"
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-500 hover:text-surface-200 transition-colors duration-200 focus:outline-none"
            aria-label="Clear search"
          >
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </form>
  )
}

export default SearchBar
