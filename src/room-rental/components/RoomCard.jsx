export default function RoomCard({ room }) {
  return (
    <article className="room-card">
      <div className={`room-photo room-photo-${room.imageTone}`}>
        <span className="room-photo-emoji" aria-hidden="true">{room.emoji}</span>
        {room.featured && <span className="room-featured">Popular</span>}
        <span className="room-photo-label">{room.photoLabel}</span>
      </div>

      <div className="room-card-content">
        <div className="room-card-topline">
          <span className="room-type-label">{room.type} room</span>
          <span className="room-rating">★ {room.rating}</span>
        </div>
        <h3>{room.title}</h3>
        <p className="room-location">⌖ {room.location}</p>
        <div className="room-amenities">
          {room.amenities.map((amenity) => (
            <span key={amenity}>{amenity}</span>
          ))}
        </div>
        <div className="room-card-bottom">
          <p><strong>₹{room.rent.toLocaleString("en-IN")}</strong><span> / month</span></p>
          <a href={`mailto:hello@roomnest.example?subject=${encodeURIComponent(`Enquiry: ${room.title}`)}`}>
            Enquire
          </a>
        </div>
      </div>
    </article>
  );
}
