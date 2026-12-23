import {useCallback, useEffect, useState} from 'react';
import {formatDateVN} from './utils.js';

const CURRENT_USER = 'Nam';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [confirmId, setConfirmId] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);

  const loadBookings = useCallback(() => {
    setLoading(true);
    setError('');
    return fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không tải được lịch đặt phòng');
        return res.json();
      })
      .then((data) => {
        setBookings(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async (booking) => {
    setSubmittingId(booking.id);
    setError('');
    setMessage('');
    try {
      const res = await fetch(`/api/bookings/${booking.id}/cancel`, {method: 'PATCH'});
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || 'Không thể hủy lịch');
        return;
      }
      setConfirmId(null);
      setMessage(`Đã hủy lịch "${booking.title}".`);
      await loadBookings();
    } catch {
      setError('Không kết nối được tới máy chủ API');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <section aria-label="Lịch của tôi">
      {error && <p className="error-text" role="alert">{error}</p>}
      {message && <p className="success-text" role="status">{message}</p>}
      {loading && <p className="status-text">Đang tải lịch đặt phòng...</p>}

      {!loading && bookings.length === 0 && (
        <div className="empty-state">
          <p>Bạn chưa có lịch đặt phòng nào.</p>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            const isConfirming = confirmId === booking.id;
            return (
              <article key={booking.id} className="info-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-meta">
                    {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <span className={isCancelled ? 'status-badge cancelled' : 'status-badge active'}>
                    {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                  </span>
                </div>

                {!isCancelled && !isConfirming && (
                  <button
                    type="button"
                    className="btn-outline-danger"
                    onClick={() => {
                      setConfirmId(booking.id);
                      setError('');
                      setMessage('');
                    }}
                  >
                    Hủy lịch
                  </button>
                )}

                {!isCancelled && isConfirming && (
                  <div className="confirm-box" role="alertdialog" aria-label={`Xác nhận hủy ${booking.title}`}>
                    <p className="confirm-text">Bạn chắc chắn muốn hủy lịch này?</p>
                    <div className="confirm-actions">
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={submittingId === booking.id}
                        onClick={() => handleConfirmCancel(booking)}
                      >
                        {submittingId === booking.id ? 'Đang hủy...' : 'Xác nhận hủy'}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={submittingId === booking.id}
                        onClick={() => setConfirmId(null)}
                      >
                        Không
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
