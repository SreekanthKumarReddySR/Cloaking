export default function Navbar() {
  return (
    <header className="rental-navbar">
      <a className="rental-brand" href="/home" aria-label="RoomNest home">
        <span className="rental-brand-icon">⌂</span>
        <span>room<span>nest</span></span>
      </a>
      <a className="rental-list-property" href="#listings">
        Find a room <span aria-hidden="true">↗</span>
      </a>
    </header>
  );
}
