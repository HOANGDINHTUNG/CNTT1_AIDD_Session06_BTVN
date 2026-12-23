import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const BOOKING_SELECT = `
  SELECT b.id, b.room_id AS roomId, r.name AS roomName, b.owner, b.title,
         b.date, b.start_time AS startTime, b.end_time AS endTime,
         b.status, b.cancelled_at AS cancelledAt
  FROM bookings b
  JOIN rooms r ON r.id = b.room_id
`;

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    const date = url.searchParams.get('date');
    const rooms = db.prepare('SELECT id, name, capacity FROM rooms ORDER BY id ASC').all();
    if (!date) return send(response, 200, rooms);
    const activeBookings = db
      .prepare(`
        SELECT room_id AS roomId, start_time AS startTime, end_time AS endTime
        FROM bookings
        WHERE date = ? AND status = 'active'
        ORDER BY start_time ASC
      `)
      .all(date);
    const byRoom = new Map();
    for (const slot of activeBookings) {
      if (!byRoom.has(slot.roomId)) byRoom.set(slot.roomId, []);
      byRoom.get(slot.roomId).push({startTime: slot.startTime, endTime: slot.endTime});
    }
    return send(
      response,
      200,
      rooms.map((room) => ({...room, bookedSlots: byRoom.get(room.id) || []})),
    );
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const owner = url.searchParams.get('owner');
    const rows = owner
      ? db.prepare(`${BOOKING_SELECT} WHERE b.owner = ? ORDER BY b.date ASC, b.start_time ASC`).all(owner)
      : db.prepare(`${BOOKING_SELECT} ORDER BY b.date ASC, b.start_time ASC`).all();
    return send(response, 200, rows);
  }

  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = body || {};
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare(`
        SELECT id FROM bookings
        WHERE room_id = ? AND date = ? AND status = 'active' AND start_time < ? AND end_time > ?
      `)
      .get(Number(roomId), date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare(`
      INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status)
      VALUES (?, ?, ?, ?, ?, ?, 'active')
    `).run(Number(roomId), owner, title, date, startTime, endTime);
    return send(response, 201, {ok: true});
  }

  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const id = Number(cancelMatch[1]);
    const result = db
      .prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ? AND status = 'active'")
      .run(new Date().toISOString(), id);
    if (result.changes === 0) {
      return send(response, 404, {error: 'Không tìm thấy lịch đang hoạt động để hủy'});
    }
    return send(response, 200, {ok: true});
  }

  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
