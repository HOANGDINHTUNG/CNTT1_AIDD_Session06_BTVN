import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import BookingForm from './BookingForm.jsx';
import Rooms from './Rooms.jsx';
import MyBookings from './MyBookings.jsx';
import './styles.css';

const TITLES = {
  book: 'Đặt phòng họp',
  rooms: 'Phòng họp',
  my: 'Lịch của tôi',
};

function App() {
  const [screen, setScreen] = useState('rooms');
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const handleBookRoom = (roomId, date) => {
    setSelectedRoomId(roomId ?? null);
    setSelectedDate(date ?? null);
    setScreen('book');
  };

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav" aria-label="Điều hướng chính">
            <button
              type="button"
              className={screen === 'book' ? 'nav-link active' : 'nav-link'}
              onClick={() => setScreen('book')}
            >
              Đặt phòng
            </button>
            <button
              type="button"
              className={screen === 'rooms' ? 'nav-link active' : 'nav-link'}
              onClick={() => setScreen('rooms')}
            >
              Phòng họp
            </button>
            <button
              type="button"
              className={screen === 'my' ? 'nav-link active' : 'nav-link'}
              onClick={() => setScreen('my')}
            >
              Lịch của tôi
            </button>
          </nav>
        </div>
      </header>

      <main className="app-container">
        <h1 className="page-title">{TITLES[screen]}</h1>
        {screen === 'book' && (
          <BookingForm
            key={`${selectedRoomId ?? 'default'}-${selectedDate ?? 'default'}`}
            initialRoomId={selectedRoomId}
            initialDate={selectedDate}
          />
        )}
        {screen === 'rooms' && <Rooms onBookRoom={handleBookRoom} />}
        {screen === 'my' && <MyBookings />}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
