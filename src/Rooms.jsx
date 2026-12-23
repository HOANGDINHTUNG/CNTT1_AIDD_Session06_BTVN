import {useEffect, useState} from 'react';
import {formatDateVN} from './utils.js';

export default function Rooms({onBookRoom}) {
  const [date, setDate] = useState('2026-12-14');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không tải được danh sách phòng');
        return res.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [date]);

  return (
    <section aria-label="Danh sách phòng họp">
      <div className="date-filter-row">
        <label className="date-pill" htmlFor="rooms-date">
          <span>Ngày: {formatDateVN(date)}</span>
          <input
            id="rooms-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-label="Chọn ngày xem phòng"
          />
        </label>
      </div>

      {loading && <p className="status-text">Đang tải danh sách phòng...</p>}
      {error && <p className="error-text" role="alert">{error}</p>}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => (
            <article key={room.id} className="info-card">
              <div className="card-body">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                {room.bookedSlots && room.bookedSlots.length > 0 ? (
                  room.bookedSlots.map((slot, idx) => (
                    <p key={idx} className="card-meta">
                      {slot.startTime}–{slot.endTime} đã đặt
                    </p>
                  ))
                ) : (
                  <p className="card-meta">Còn trống cả ngày</p>
                )}
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onBookRoom(room.id, date)}
              >
                Đặt phòng này
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
