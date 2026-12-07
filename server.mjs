// Booking 全栈服务器 | 贾皓尧 | 24001011116 | JHY | 2026-12-07
import { createServer } from 'node:http';
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, databasePath } from './backend/database.mjs';
import {
  createSession,
  deleteSession,
  getSessionUser,
  hashPassword,
  publicUser,
  verifyPassword
} from './backend/auth.mjs';

const projectRoot = resolve(fileURLToPath(new URL('.', import.meta.url)));
const host = process.env.HOST || '0.0.0.0';
const port = Number(process.env.PORT || 4173);
const maxBodyBytes = 1024 * 1024;
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

if (db.prepare('SELECT COUNT(*) AS count FROM hotels').get().count === 0) {
  const seedPath = resolve(projectRoot, 'backend', 'seed.sql');
  db.exec(readFileSync(seedPath, 'utf8'));
  console.log('SQLite 初始数据导入完成');
}

class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function sendJSON(response, status, payload) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(JSON.stringify(payload));
}

function sendData(response, data, status = 200, message = 'ok') {
  sendJSON(response, status, { code: 0, message, data });
}

function sendError(response, code, message) {
  sendJSON(response, code, { code, message, data: null });
}

async function readBody(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > maxBodyBytes) throw new ApiError(413, '请求内容过大');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError(400, '请求内容不是有效的 JSON');
  }
}

function requireUser(request) {
  const user = getSessionUser(request);
  if (!user) throw new ApiError(401, '请先登录');
  return user;
}

function requireAdmin(request) {
  const user = requireUser(request);
  if (user.role !== 'admin') throw new ApiError(403, '需要管理员权限');
  return user;
}

function getPagination(url, defaultSize = 6) {
  const page = Math.max(1, Number.parseInt(url.searchParams.get('page') || '1', 10) || 1);
  const size = Math.min(50, Math.max(1, Number.parseInt(url.searchParams.get('size') || String(defaultSize), 10) || defaultSize));
  return { page, size, offset: (page - 1) * size };
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function isValidPhone(value) {
  return /^1\d{10}$/.test(String(value || '').replace(/\s/g, ''));
}

function formatHotel(row) {
  if (!row) return null;
  const hotelId = row.id;
  const gallery = db.prepare(`
    SELECT image FROM hotel_gallery WHERE hotel_id = ? ORDER BY sort_order
  `).all(hotelId).map((item) => item.image);
  const tags = db.prepare(`
    SELECT tag FROM hotel_tags WHERE hotel_id = ? ORDER BY rowid
  `).all(hotelId).map((item) => item.tag);
  const amenities = db.prepare(`
    SELECT amenity FROM hotel_amenities WHERE hotel_id = ? ORDER BY rowid
  `).all(hotelId).map((item) => item.amenity);
  const rooms = db.prepare(`
    SELECT id, name, beds, size, breakfast, price, left_count
    FROM rooms WHERE hotel_id = ? ORDER BY price
  `).all(hotelId).map((room) => ({
    id: room.id,
    name: room.name,
    beds: room.beds,
    size: room.size,
    breakfast: room.breakfast,
    price: room.price,
    left: room.left_count
  }));
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    district: row.district,
    type: row.type,
    stars: row.stars,
    rating: row.rating,
    ratingLabel: row.rating_label,
    reviewCount: row.review_count,
    price: row.price,
    originalPrice: row.original_price,
    image: row.image,
    gallery,
    tags,
    amenities,
    description: row.description,
    distance: row.distance,
    featured: Boolean(row.featured),
    rooms
  };
}

function getHotel(id) {
  return formatHotel(db.prepare('SELECT * FROM hotels WHERE id = ?').get(id));
}

function listHotels(searchParams, user = null) {
  const where = [];
  const params = [];
  const destination = String(searchParams.get('destination') || '').trim();
  if (destination) {
    where.push('(h.city LIKE ? OR h.name LIKE ? OR h.district LIKE ?)');
    const term = `%${destination}%`;
    params.push(term, term, term);
  }
  const maxPrice = Number(searchParams.get('maxPrice') || 0);
  if (maxPrice > 0) {
    where.push('h.price <= ?');
    params.push(maxPrice);
  }
  const minRating = Number(searchParams.get('minRating') || 0);
  if (minRating > 0) {
    where.push('h.rating >= ?');
    params.push(minRating);
  }
  const types = String(searchParams.get('types') || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  if (types.length) {
    where.push(`h.type IN (${types.map(() => '?').join(',')})`);
    params.push(...types);
  }

  let favoriteJoin = '';
  if (searchParams.get('favorites') === '1') {
    if (!user) throw new ApiError(401, '登录后才能查看收藏');
    favoriteJoin = 'JOIN favorites f ON f.hotel_id = h.id AND f.user_id = ?';
    params.unshift(user.id);
  }

  const sortMap = {
    'price-asc': 'h.price ASC',
    'rating-desc': 'h.rating DESC',
    recommended: 'h.featured DESC, h.rating DESC'
  };
  const sort = sortMap[searchParams.get('sort')] || sortMap.recommended;
  const rows = db.prepare(`
    SELECT h.* FROM hotels h
    ${favoriteJoin}
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY ${sort}
  `).all(...params);
  return rows.map(formatHotel);
}

function formatReview(row) {
  return {
    id: row.id,
    hotelId: row.hotel_id,
    name: row.name,
    initial: row.initial,
    location: row.location,
    tripType: row.trip_type,
    score: row.score,
    date: row.review_date,
    content: row.content
  };
}

function getDestinationList() {
  return db.prepare(`
    SELECT id, name, subtitle, hotel_count, image, tag FROM destinations ORDER BY rowid
  `).all().map((row) => ({
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    count: row.hotel_count,
    image: row.image,
    tag: row.tag
  }));
}

function formatOrder(row) {
  return {
    id: row.id,
    hotelId: row.hotel_id,
    hotelName: row.hotel_name,
    city: `${row.city} · ${row.district}`,
    image: row.image,
    checkin: row.checkin,
    checkout: row.checkout,
    guests: row.guests,
    room: row.room_name,
    roomId: row.room_id,
    guestName: row.guest_name,
    email: row.email,
    phone: row.phone,
    arrivalTime: row.arrival_time,
    request: row.special_request,
    nights: row.nights,
    subtotal: row.subtotal,
    fees: row.fees,
    discount: row.discount,
    status: row.status,
    total: row.total,
    createdAt: row.created_at
  };
}

const orderSelect = `
  SELECT o.*, h.name AS hotel_name, h.city, h.district, h.image, r.name AS room_name
  FROM orders o
  JOIN hotels h ON h.id = o.hotel_id
  JOIN rooms r ON r.id = o.room_id
`;

function getOrder(orderId, userId) {
  const row = db.prepare(`${orderSelect} WHERE o.id = ? AND o.user_id = ?`).get(orderId, userId);
  return row ? formatOrder(row) : null;
}

function getOrders(userId, status = '') {
  const rows = status && ['upcoming', 'completed', 'cancelled'].includes(status)
    ? db.prepare(`${orderSelect} WHERE o.user_id = ? AND o.status = ? ORDER BY o.created_at DESC`).all(userId, status)
    : db.prepare(`${orderSelect} WHERE o.user_id = ? ORDER BY o.created_at DESC`).all(userId);
  return rows.map(formatOrder);
}

function calculateDates(checkin, checkout) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkin) || !/^\d{4}-\d{2}-\d{2}$/.test(checkout)) {
    throw new ApiError(400, '入住与退房日期格式错误');
  }
  const start = new Date(`${checkin}T00:00:00Z`);
  const end = new Date(`${checkout}T00:00:00Z`);
  const nights = Math.round((end - start) / 86400000);
  if (!Number.isFinite(nights) || nights < 1) throw new ApiError(400, '退房日期必须晚于入住日期');
  return nights;
}

async function handleAPI(request, response, url) {
  const method = request.method;
  const pathname = url.pathname;

  if (method === 'GET' && pathname === '/api/health') {
    const hotelCount = db.prepare('SELECT COUNT(*) AS count FROM hotels').get().count;
    const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders').get().count;
    sendData(response, {
      service: 'booking-mobile',
      database: 'sqlite',
      hotelCount,
      orderCount,
      uptime: Math.round(process.uptime())
    });
    return;
  }

  if (method === 'GET' && pathname === '/api/home') {
    const user = getSessionUser(request);
    sendData(response, {
      hotels: listHotels(new URLSearchParams()),
      destinations: getDestinationList(),
      reviews: user
        ? db.prepare('SELECT * FROM reviews ORDER BY review_date DESC LIMIT 4').all().map(formatReview)
        : [],
      reviewsLocked: !user
    });
    return;
  }

  if (method === 'GET' && pathname === '/api/hotels') {
    const user = getSessionUser(request);
    sendData(response, listHotels(url.searchParams, user));
    return;
  }

  const hotelMatch = pathname.match(/^\/api\/hotels\/([^/]+)$/);
  if (method === 'GET' && hotelMatch) {
    const hotel = getHotel(decodeURIComponent(hotelMatch[1]));
    if (!hotel) throw new ApiError(404, '酒店不存在');
    sendData(response, hotel);
    return;
  }

  if (method === 'GET' && pathname === '/api/destinations') {
    sendData(response, getDestinationList());
    return;
  }

  if (method === 'GET' && pathname === '/api/reviews') {
    requireUser(request);
    const hotelId = url.searchParams.get('hotelId');
    const rows = hotelId
      ? db.prepare('SELECT * FROM reviews WHERE hotel_id = ? ORDER BY review_date DESC').all(hotelId)
      : db.prepare('SELECT * FROM reviews ORDER BY review_date DESC').all();
    sendData(response, rows.map(formatReview));
    return;
  }

  if (method === 'POST' && pathname === '/api/reviews') {
    const user = requireUser(request);
    const body = await readBody(request);
    const hotelId = String(body.hotelId || '');
    if (!getHotel(hotelId)) throw new ApiError(404, '酒店不存在');
    const score = Number(body.score);
    const content = String(body.content || '').trim();
    const tripType = String(body.tripType || '休闲旅行').trim();
    if (!Number.isFinite(score) || score < 1 || score > 10) throw new ApiError(422, '评分需要介于 1 到 10 分');
    if (content.length < 5 || content.length > 500) throw new ApiError(422, '评价内容需要 5–500 个字符');
    const id = `jiareview-${Date.now()}`;
    const initial = user.name.slice(0, 1);
    db.prepare(`
      INSERT INTO reviews (id,hotel_id,name,initial,location,trip_type,score,review_date,content)
      VALUES (?,?,?,?,?,?,?,?,?)
    `).run(id, hotelId, user.name, initial, '当前用户', tripType, score, new Date().toISOString().slice(0, 10), content);
    const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
    sendData(response, formatReview(review), 201, '评价已发布');
    return;
  }

  if (method === 'GET' && pathname === '/api/faqs') {
    const keyword = String(url.searchParams.get('q') || '').trim();
    const rows = keyword
      ? db.prepare(`
          SELECT id, question, answer, category FROM faqs
          WHERE question LIKE ? OR answer LIKE ? OR category LIKE ?
          ORDER BY id
        `).all(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
      : db.prepare('SELECT id, question, answer, category FROM faqs ORDER BY id').all();
    sendData(response, rows);
    return;
  }

  if (method === 'POST' && pathname === '/api/auth/register') {
    const body = await readBody(request);
    const name = String(body.name || '').trim();
    const email = normalizeEmail(body.email);
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    if (name.length < 2 || name.length > 20) throw new ApiError(422, '姓名需要 2–20 个字符');
    if (!isValidEmail(email)) throw new ApiError(422, '电子邮箱格式错误');
    if (!isValidPhone(phone)) throw new ApiError(422, '请输入 11 位手机号码');
    if (password.length < 6) throw new ApiError(422, '密码至少需要 6 位字符');
    if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
      throw new ApiError(409, '该电子邮箱已注册');
    }
    const initials = name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'JHY';
    const result = db.prepare(`
      INSERT INTO users (name, initials, email, phone, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, initials, email, phone, hashPassword(password), new Date().toISOString());
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(result.lastInsertRowid));
    sendData(response, { user: publicUser(user) }, 201, '注册成功');
    return;
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    const body = await readBody(request);
    const email = normalizeEmail(body.email);
    const password = String(body.password || '');
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      throw new ApiError(401, '邮箱或密码错误');
    }
    const token = createSession(user.id);
    sendData(response, { token, user: publicUser(user) }, 200, '登录成功');
    return;
  }

  if (method === 'GET' && pathname === '/api/auth/me') {
    sendData(response, publicUser(requireUser(request)));
    return;
  }

  if (method === 'DELETE' && pathname === '/api/auth/logout') {
    requireUser(request);
    deleteSession(request);
    sendData(response, null, 200, '已退出登录');
    return;
  }

  if (method === 'GET' && pathname === '/api/favorites') {
    const user = requireUser(request);
    const ids = db.prepare(`
      SELECT hotel_id FROM favorites WHERE user_id = ? ORDER BY created_at DESC
    `).all(user.id).map((row) => row.hotel_id);
    sendData(response, { ids, hotels: ids.map(getHotel).filter(Boolean) });
    return;
  }

  const favoriteMatch = pathname.match(/^\/api\/favorites\/([^/]+)$/);
  if (favoriteMatch && ['POST', 'DELETE'].includes(method)) {
    const user = requireUser(request);
    const hotelId = decodeURIComponent(favoriteMatch[1]);
    if (!getHotel(hotelId)) throw new ApiError(404, '酒店不存在');
    if (method === 'POST') {
      db.prepare(`
        INSERT OR IGNORE INTO favorites (user_id, hotel_id, created_at) VALUES (?, ?, ?)
      `).run(user.id, hotelId, new Date().toISOString());
      sendData(response, { hotelId, active: true }, 201, '已收藏');
    } else {
      db.prepare('DELETE FROM favorites WHERE user_id = ? AND hotel_id = ?').run(user.id, hotelId);
      sendData(response, { hotelId, active: false }, 200, '已取消收藏');
    }
    return;
  }

  if (method === 'GET' && pathname === '/api/account/summary') {
    const user = requireUser(request);
    const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders WHERE user_id = ?').get(user.id).count;
    const favoriteCount = db.prepare('SELECT COUNT(*) AS count FROM favorites WHERE user_id = ?').get(user.id).count;
    sendData(response, {
      user: publicUser(user),
      orderCount,
      favoriteCount,
      points: 680
    });
    return;
  }

  if (method === 'GET' && pathname === '/api/orders') {
    const user = requireUser(request);
    sendData(response, getOrders(user.id, url.searchParams.get('status') || ''));
    return;
  }

  if (method === 'POST' && pathname === '/api/orders') {
    const user = requireUser(request);
    const body = await readBody(request);
    const hotel = getHotel(String(body.hotelId || ''));
    if (!hotel) throw new ApiError(404, '酒店不存在');
    const room = hotel.rooms.find((item) => item.id === body.roomId) || hotel.rooms[0];
    const checkin = String(body.checkin || '');
    const checkout = String(body.checkout || '');
    const nights = calculateDates(checkin, checkout);
    const guestName = String(body.guestName || '').trim();
    const email = normalizeEmail(body.email);
    const phone = String(body.phone || '').trim();
    if (guestName.length < 2 || guestName.length > 20) throw new ApiError(422, '住客姓名格式错误');
    if (!isValidEmail(email)) throw new ApiError(422, '电子邮箱格式错误');
    if (!isValidPhone(phone)) throw new ApiError(422, '手机号码格式错误');
    const guests = Math.max(1, Math.min(9, Number(body.guests || 1)));
    const subtotal = room.price * nights;
    const fees = Math.round(subtotal * .12);
    const discount = Math.round(subtotal * .05);
    const total = subtotal + fees - discount;
    const orderId = `BKJHY${String(Date.now()).slice(-10)}`;
    db.prepare(`
      INSERT INTO orders (
        id,user_id,hotel_id,room_id,checkin,checkout,guests,guest_name,email,phone,
        arrival_time,special_request,nights,subtotal,fees,discount,total,status,created_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      orderId, user.id, hotel.id, room.id, checkin, checkout, guests, guestName, email, phone,
      String(body.arrivalTime || '16:00–18:00'), String(body.specialRequest || '').slice(0, 160),
      nights, subtotal, fees, discount, total, 'upcoming', new Date().toISOString()
    );
    sendData(response, getOrder(orderId, user.id), 201, '预订成功');
    return;
  }

  const orderMatch = pathname.match(/^\/api\/orders\/([^/]+)$/);
  if (orderMatch && method === 'GET') {
    const user = requireUser(request);
    const order = getOrder(decodeURIComponent(orderMatch[1]), user.id);
    if (!order) throw new ApiError(404, '订单不存在');
    sendData(response, order);
    return;
  }

  const orderStatusMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
  if (orderStatusMatch && method === 'PATCH') {
    const user = requireUser(request);
    const body = await readBody(request);
    const status = String(body.status || '');
    if (!['upcoming', 'completed', 'cancelled'].includes(status)) throw new ApiError(422, '订单状态无效');
    const result = db.prepare(`
      UPDATE orders SET status = ? WHERE id = ? AND user_id = ?
    `).run(status, decodeURIComponent(orderStatusMatch[1]), user.id);
    if (!result.changes) throw new ApiError(404, '订单不存在');
    sendData(response, getOrder(decodeURIComponent(orderStatusMatch[1]), user.id), 200, '订单状态已更新');
    return;
  }

  if (method === 'GET' && pathname === '/api/admin/stats') {
    requireAdmin(request);
    const stats = db.prepare(`
      SELECT status, COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue
      FROM orders GROUP BY status
    `).all();
    const hotelTypes = db.prepare(`
      SELECT type AS label, COUNT(*) AS count FROM hotels GROUP BY type ORDER BY count DESC
    `).all();
    const dailyOrders = db.prepare(`
      SELECT substr(created_at, 1, 10) AS date, COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue
      FROM orders GROUP BY substr(created_at, 1, 10)
      ORDER BY date DESC LIMIT 7
    `).all().reverse();
    sendData(response, {
      hotels: db.prepare('SELECT COUNT(*) AS count FROM hotels').get().count,
      users: db.prepare('SELECT COUNT(*) AS count FROM users').get().count,
      orders: db.prepare('SELECT COUNT(*) AS count FROM orders').get().count,
      revenue: stats.filter((item) => item.status !== 'cancelled')
        .reduce((sum, item) => sum + item.revenue, 0),
      statuses: stats,
      hotelTypes,
      dailyOrders
    });
    return;
  }

  if (pathname === '/api/admin/hotels' && method === 'GET') {
    requireAdmin(request);
    const { page, size, offset } = getPagination(url);
    const keyword = String(url.searchParams.get('q') || '').trim();
    const term = `%${keyword}%`;
    const total = keyword
      ? db.prepare(`
          SELECT COUNT(*) AS count FROM hotels
          WHERE name LIKE ? OR city LIKE ? OR district LIKE ? OR type LIKE ?
        `).get(term, term, term, term).count
      : db.prepare('SELECT COUNT(*) AS count FROM hotels').get().count;
    const rows = keyword
      ? db.prepare(`
          SELECT * FROM hotels
          WHERE name LIKE ? OR city LIKE ? OR district LIKE ? OR type LIKE ?
          ORDER BY name LIMIT ? OFFSET ?
        `).all(term, term, term, term, size, offset)
      : db.prepare('SELECT * FROM hotels ORDER BY name LIMIT ? OFFSET ?').all(size, offset);
    sendData(response, { page, size, total, list: rows.map(formatHotel) });
    return;
  }

  if (pathname === '/api/admin/hotels' && method === 'POST') {
    requireAdmin(request);
    const body = await readBody(request);
    const name = String(body.name || '').trim();
    const city = String(body.city || '').trim();
    const district = String(body.district || '').trim();
    const type = String(body.type || '').trim();
    const price = Math.max(1, Number(body.price || 0));
    if (!name || !city || !district || !type) throw new ApiError(422, '酒店名称、城市、区域和类型不能为空');
    const id = `jiahotel-${Date.now()}`;
    const image = String(body.image || 'images/hotel-waitan.svg');
    db.prepare(`
      INSERT INTO hotels (
        id,name,city,district,type,stars,rating,rating_label,review_count,
        price,original_price,image,distance,description,featured
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      id, name, city, district, type, Number(body.stars || 4), Number(body.rating || 8.8),
      String(body.ratingLabel || '很好'), 0, price, Math.max(price, Number(body.originalPrice || price)),
      image, String(body.distance || '距市中心 1 公里'), String(body.description || `${name}是一家位于${city}的${type}。`),
      body.featured ? 1 : 0
    );
    db.prepare('INSERT INTO hotel_gallery (hotel_id,image,sort_order) VALUES (?,?,0)').run(id, image);
    db.prepare('INSERT INTO hotel_tags (hotel_id,tag) VALUES (?,?)').run(id, '新上架');
    db.prepare('INSERT INTO hotel_amenities (hotel_id,amenity) VALUES (?,?)').run(id, '免费高速 Wi-Fi');
    db.prepare(`
      INSERT INTO rooms (id,hotel_id,name,beds,size,breakfast,price,left_count)
      VALUES (?,?,?,?,?,?,?,?)
    `).run(`${id}-room`, id, '标准大床房', '1 张大床', '32 m²', '含双早', price, 5);
    sendData(response, getHotel(id), 201, '酒店已创建');
    return;
  }

  const adminHotelMatch = pathname.match(/^\/api\/admin\/hotels\/([^/]+)$/);
  if (adminHotelMatch && method === 'PUT') {
    requireAdmin(request);
    const id = decodeURIComponent(adminHotelMatch[1]);
    if (!getHotel(id)) throw new ApiError(404, '酒店不存在');
    const body = await readBody(request);
    const price = Math.max(1, Number(body.price || 0));
    db.prepare(`
      UPDATE hotels SET name = ?, city = ?, district = ?, type = ?, stars = ?,
        rating = ?, price = ?, original_price = ?, image = ?, distance = ?,
        description = ?, featured = ? WHERE id = ?
    `).run(
      String(body.name || '').trim(), String(body.city || '').trim(), String(body.district || '').trim(),
      String(body.type || '').trim(), Number(body.stars || 4), Number(body.rating || 8.8),
      price, Math.max(price, Number(body.originalPrice || price)), String(body.image || 'images/hotel-waitan.svg'),
      String(body.distance || '距市中心 1 公里'), String(body.description || ''), body.featured ? 1 : 0, id
    );
    sendData(response, getHotel(id), 200, '酒店已更新');
    return;
  }

  if (adminHotelMatch && method === 'DELETE') {
    requireAdmin(request);
    const id = decodeURIComponent(adminHotelMatch[1]);
    const used = db.prepare('SELECT COUNT(*) AS count FROM orders WHERE hotel_id = ?').get(id).count;
    if (used) throw new ApiError(409, '该酒店存在订单，不能删除');
    const result = db.prepare('DELETE FROM hotels WHERE id = ?').run(id);
    if (!result.changes) throw new ApiError(404, '酒店不存在');
    sendData(response, { id }, 200, '酒店已删除');
    return;
  }

  if (pathname === '/api/admin/orders' && method === 'GET') {
    requireAdmin(request);
    const { page, size, offset } = getPagination(url);
    const keyword = String(url.searchParams.get('q') || '').trim();
    const status = String(url.searchParams.get('status') || '').trim();
    const where = [];
    const params = [];
    if (keyword) {
      where.push('(o.id LIKE ? OR o.guest_name LIKE ? OR o.email LIKE ? OR h.name LIKE ?)');
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`, `%${keyword}%`);
    }
    if (['upcoming', 'completed', 'cancelled'].includes(status)) {
      where.push('o.status = ?');
      params.push(status);
    }
    const suffix = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = db.prepare(`
      SELECT COUNT(*) AS count FROM orders o JOIN hotels h ON h.id = o.hotel_id ${suffix}
    `).get(...params).count;
    const rows = db.prepare(`
      ${orderSelect} ${suffix}
      ORDER BY o.created_at DESC LIMIT ? OFFSET ?
    `).all(...params, size, offset);
    sendData(response, { page, size, total, list: rows.map(formatOrder) });
    return;
  }

  if (pathname === '/api/admin/orders' && method === 'POST') {
    requireAdmin(request);
    const body = await readBody(request);
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(Number(body.userId));
    if (!user) throw new ApiError(422, '请选择有效用户');
    const hotel = getHotel(String(body.hotelId || ''));
    if (!hotel) throw new ApiError(422, '请选择有效酒店');
    const room = hotel.rooms.find((item) => item.id === body.roomId) || hotel.rooms[0];
    const checkin = String(body.checkin || '');
    const checkout = String(body.checkout || '');
    const nights = calculateDates(checkin, checkout);
    const subtotal = room.price * nights;
    const fees = Math.round(subtotal * .12);
    const discount = Math.round(subtotal * .05);
    const total = subtotal + fees - discount;
    const orderId = `BKJHY${String(Date.now()).slice(-10)}`;
    db.prepare(`
      INSERT INTO orders (
        id,user_id,hotel_id,room_id,checkin,checkout,guests,guest_name,email,phone,
        arrival_time,special_request,nights,subtotal,fees,discount,total,status,created_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      orderId, user.id, hotel.id, room.id, checkin, checkout,
      Math.max(1, Number(body.guests || 1)), String(body.guestName || '后台用户').trim(),
      normalizeEmail(body.email), String(body.phone || '').trim(), String(body.arrivalTime || '16:00–18:00'),
      String(body.specialRequest || ''), nights, subtotal, fees, discount, total,
      ['upcoming', 'completed', 'cancelled'].includes(body.status) ? body.status : 'upcoming',
      new Date().toISOString()
    );
    sendData(response, getOrder(orderId, user.id), 201, '订单已创建');
    return;
  }

  const adminOrderMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
  if (adminOrderMatch && method === 'PUT') {
    requireAdmin(request);
    const id = decodeURIComponent(adminOrderMatch[1]);
    const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!existing) throw new ApiError(404, '订单不存在');
    const body = await readBody(request);
    const status = ['upcoming', 'completed', 'cancelled'].includes(body.status) ? body.status : existing.status;
    db.prepare(`
      UPDATE orders SET guest_name = ?, email = ?, phone = ?, arrival_time = ?,
        special_request = ?, guests = ?, status = ? WHERE id = ?
    `).run(
      String(body.guestName || existing.guest_name).trim(), normalizeEmail(body.email || existing.email),
      String(body.phone || existing.phone).trim(), String(body.arrivalTime || existing.arrival_time),
      String(body.specialRequest ?? existing.special_request), Math.max(1, Number(body.guests || existing.guests)),
      status, id
    );
    const ownerId = db.prepare('SELECT user_id FROM orders WHERE id = ?').get(id).user_id;
    sendData(response, getOrder(id, ownerId), 200, '订单已更新');
    return;
  }

  if (adminOrderMatch && method === 'DELETE') {
    requireAdmin(request);
    const result = db.prepare('DELETE FROM orders WHERE id = ?').run(decodeURIComponent(adminOrderMatch[1]));
    if (!result.changes) throw new ApiError(404, '订单不存在');
    sendData(response, { id: decodeURIComponent(adminOrderMatch[1]) }, 200, '订单已删除');
    return;
  }

  if (pathname === '/api/admin/users' && method === 'GET') {
    requireAdmin(request);
    const { page, size, offset } = getPagination(url);
    const keyword = String(url.searchParams.get('q') || '').trim();
    const term = `%${keyword}%`;
    const total = keyword
      ? db.prepare(`
          SELECT COUNT(*) AS count FROM users
          WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?
        `).get(term, term, term).count
      : db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
    const rows = keyword
      ? db.prepare(`
          SELECT id,name,initials,email,phone,role,created_at FROM users
          WHERE name LIKE ? OR email LIKE ? OR phone LIKE ?
          ORDER BY id LIMIT ? OFFSET ?
        `).all(term, term, term, size, offset)
      : db.prepare(`
          SELECT id,name,initials,email,phone,role,created_at FROM users
          ORDER BY id LIMIT ? OFFSET ?
        `).all(size, offset);
    sendData(response, { page, size, total, list: rows.map(publicUser) });
    return;
  }

  if (pathname === '/api/admin/users' && method === 'POST') {
    requireAdmin(request);
    const body = await readBody(request);
    const name = String(body.name || '').trim();
    const email = normalizeEmail(body.email);
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    if (name.length < 2 || !isValidEmail(email) || !isValidPhone(phone) || password.length < 6) {
      throw new ApiError(422, '用户姓名、邮箱、手机号或密码格式错误');
    }
    if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw new ApiError(409, '邮箱已存在');
    const initials = name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'JHY';
    const role = body.role === 'admin' ? 'admin' : 'user';
    const result = db.prepare(`
      INSERT INTO users (name,initials,email,phone,password_hash,role,created_at)
      VALUES (?,?,?,?,?,?,?)
    `).run(name, initials, email, phone, hashPassword(password), role, new Date().toISOString());
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(result.lastInsertRowid));
    sendData(response, publicUser(user), 201, '用户已创建');
    return;
  }

  const adminUserMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
  if (adminUserMatch && method === 'PUT') {
    const admin = requireAdmin(request);
    const userId = Number(adminUserMatch[1]);
    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!existing) throw new ApiError(404, '用户不存在');
    const body = await readBody(request);
    const email = normalizeEmail(body.email || existing.email);
    const role = body.role === 'admin' ? 'admin' : 'user';
    if (userId === admin.id && role !== 'admin') throw new ApiError(409, '不能取消当前管理员权限');
    const duplicate = db.prepare('SELECT id FROM users WHERE email = ? AND id <> ?').get(email, userId);
    if (duplicate) throw new ApiError(409, '邮箱已被其他用户使用');
    const name = String(body.name || existing.name).trim();
    db.prepare(`
      UPDATE users SET name = ?, email = ?, phone = ?, role = ? WHERE id = ?
    `).run(name, email, String(body.phone || existing.phone).trim(), role, userId);
    if (body.password) {
      if (String(body.password).length < 6) throw new ApiError(422, '新密码至少需要 6 位字符');
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(String(body.password)), userId);
    }
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    sendData(response, publicUser(updated), 200, '用户已更新');
    return;
  }

  if (adminUserMatch && method === 'DELETE') {
    const admin = requireAdmin(request);
    const userId = Number(adminUserMatch[1]);
    if (userId === admin.id) throw new ApiError(409, '不能删除当前登录管理员');
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(userId);
    if (!result.changes) throw new ApiError(404, '用户不存在');
    sendData(response, { id: userId }, 200, '用户已删除');
    return;
  }

  throw new ApiError(404, '接口不存在');
}

function safeStaticPath(pathname) {
  if (pathname === '/') return join(projectRoot, 'index.html');
  const relativePath = pathname.replace(/^\/+/, '');
  const segments = relativePath.split('/');
  if (segments.some((segment) => segment.startsWith('.') || segment.includes('..'))) return null;
  if (['backend', 'data', 'docs', 'tools', '.git'].includes(segments[0])) return null;
  const extension = extname(relativePath).toLowerCase();
  if (!contentTypes[extension]) return null;
  if (segments.length > 1 && !['css', 'js', 'images'].includes(segments[0])) return null;
  const target = resolve(projectRoot, normalize(relativePath));
  return target.startsWith(projectRoot + sep) ? target : null;
}

function serveStatic(request, response, pathname) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    sendError(response, 405, '请求方法不支持');
    return;
  }
  const filePath = safeStaticPath(pathname);
  if (!filePath) {
    sendError(response, 404, '静态资源不存在');
    return;
  }
  try {
    if (!statSync(filePath).isFile()) throw new Error('Not a file');
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end('<h1>404</h1><p>页面不存在，请返回 <a href="/">首页</a>。</p>');
    return;
  }
  response.writeHead(200, {
    'Content-Type': contentTypes[extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'X-Frame-Options': 'SAMEORIGIN'
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(filePath).pipe(response);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      await handleAPI(request, response, url);
    } else {
      serveStatic(request, response, decodeURIComponent(url.pathname));
    }
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error);
    if (!response.headersSent) {
      sendError(response, error instanceof ApiError ? error.code : 500,
        error instanceof ApiError ? error.message : '服务器内部错误');
    } else {
      response.end();
    }
  }
});

server.listen(port, host, () => {
  console.log(`Booking 全栈服务已启动：http://127.0.0.1:${port}`);
  console.log(`SQLite 数据库：${databasePath}`);
  const addresses = Object.values(networkInterfaces())
    .flat()
    .filter((item) => item && item.family === 'IPv4' && !item.internal)
    .map((item) => item.address);
  addresses.forEach((address) => console.log(`同一 Wi-Fi 手机访问：http://${address}:${port}`));
  console.log('按 Ctrl+C 停止服务器');
});
