import { useMemo, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import SearchBar from "./components/SearchBar.jsx";
import Filters from "./components/Filters.jsx";
import RoomCard from "./components/RoomCard.jsx";
import { rooms } from "./data/rooms.js";
import "./room-rental.css";

export default function RoomRentalApp() {
  const [search, setSearch] = useState("");
  const [roomType, setRoomType] = useState("All");
  const [maxRent, setMaxRent] = useState(30000);

  const visibleRooms = useMemo(() => {
    const term = search.trim().toLowerCase();

    return rooms.filter((room) => {
      const matchesSearch =
        !term ||
        room.title.toLowerCase().includes(term) ||
        room.location.toLowerCase().includes(term) ||
        room.type.toLowerCase().includes(term);

      const matchesType = roomType === "All" || room.type === roomType;
      const matchesRent = room.rent <= maxRent;

      return matchesSearch && matchesType && matchesRent;
    });
  }, [search, roomType, maxRent]);

  return (
    <div className="rental-app">
      <Navbar />

      <main className="rental-main">
        <section className="rental-hero">
          <p className="rental-eyebrow">FIND A PLACE THAT FEELS LIKE HOME</p>
          <h1>Your next room is closer than you think.</h1>
          <p className="rental-hero-copy">
            Explore verified sample listings for rooms, shared spaces and apartments.
          </p>
          <SearchBar value={search} onChange={setSearch} />
          <div className="rental-trust">
            <span>✓ Flexible stays</span>
            <span>✓ Local listings</span>
            <span>✓ Clear monthly rent</span>
          </div>
        </section>

        <section className="rental-listings" aria-labelledby="rental-listings-title">
          <div className="rental-section-heading">
            <div>
              <p className="rental-eyebrow">HANDPICKED FOR YOU</p>
              <h2 id="rental-listings-title">Rooms around the city</h2>
            </div>
            <span className="rental-result-count">{visibleRooms.length} places</span>
          </div>

          <Filters
            roomType={roomType}
            onRoomTypeChange={setRoomType}
            maxRent={maxRent}
            onMaxRentChange={setMaxRent}
          />

          {visibleRooms.length > 0 ? (
            <div className="room-list">
              {visibleRooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          ) : (
            <div className="rental-empty">
              <span aria-hidden="true">⌕</span>
              <h3>No rooms match those filters</h3>
              <p>Try another location, room type or rent range.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRoomType("All");
                  setMaxRent(30000);
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="rental-footer">
        <strong>RoomNest</strong>
        <span>Demo room rental experience · Sample listings only</span>
      </footer>
    </div>
  );
}
