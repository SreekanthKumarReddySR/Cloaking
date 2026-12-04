export default function SearchBar({ value, onChange }) {
  return (
    <label className="rental-search">
      <span className="rental-search-icon" aria-hidden="true">⌕</span>
      <span className="sr-only">Search by area, city or room type</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Area, city or room type"
      />
      <span className="rental-search-hint">Search</span>
    </label>
  );
}
