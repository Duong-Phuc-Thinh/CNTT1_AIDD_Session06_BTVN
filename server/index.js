import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let data;
    try { data = JSON.parse(raw); } catch { return send(response, 400, {error:'Sai dữ liệu'}); }
    const {roomId, title, date, startTime, endTime} = data || {};
    const owner = 'Nam';
    if (!Number.isInteger(Number(roomId)) || !db.prepare('SELECT id FROM rooms WHERE id = ?').get(Number(roomId))) {
      return send(response, 400, {error:'Phòng không hợp lệ'});
    }
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare('SELECT id FROM bookings WHERE cancelled = 0 AND room_id = ? AND date = ? AND start_time < ? AND end_time > ?')
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }

  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    // The public room schedule never includes other people's meeting details.
    const rows = db.prepare(`SELECT b.id, room_id, r.name AS room, date, start_time, end_time,
      cancelled, owner = 'Nam' AS mine, CASE WHEN owner = 'Nam' THEN title END AS title
      FROM bookings b JOIN rooms r ON r.id=b.room_id
      WHERE cancelled=0 OR owner='Nam' ORDER BY date,start_time,b.id`).all();
    return send(response, 200, rows);
  }
  const cancel = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'POST' && cancel) {
    const result = db.prepare("UPDATE bookings SET cancelled=1 WHERE id=? AND owner='Nam' AND cancelled=0").run(cancel[1]);
    if (!result.changes) return send(response, 404, {error:'Không tìm thấy lịch đang đặt'});
    return send(response, 200, {ok:true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(Number(process.env.BOOKING_PORT ?? 5191), '127.0.0.1', function () {
  console.log('API: http://127.0.0.1:' + this.address().port);
});
