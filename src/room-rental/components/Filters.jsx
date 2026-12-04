const roomTypes = ["All", "Private", "Shared", "Studio"];

export default function Filters({
  roomType,
  onRoomTypeChange,
  maxRent,
  onMaxRentChange
}) {
  return (
    <div className="rental-filters">
      <div className="rental-type-filters" aria-label="Filter by room type">
        {roomTypes.map((type) => (
          <button
            key={type}
            type="button"
            className={roomType === type ? "rental-filter active" : "rental-filter"}
            aria-pressed={roomType === type}
            onClick={() => onRoomTypeChange(type)}
          >
            {type}
          </button>
        ))}
      </div>

      <label className="rent-range">
        <span>Max rent: <strong>₹{maxRent.toLocaleString("en-IN")}/mo</strong></span>
        <input
          type="range"
          min="5000"
          max="30000"
          step="1000"
          value={maxRent}
          onChange={(event) => onMaxRentChange(Number(event.target.value))}
        />
      </label>
    </div>
  );
}
