/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import { jhy_query } from '../config/jhy_db.js';

const jhy_orderSelect = `
  SELECT o.jhy_order_id AS id, o.jhy_hotel_id AS hotelId,
    o.jhy_room_id AS roomId, h.jhy_name AS hotelName,
    CONCAT(h.jhy_city, ' · ', h.jhy_district) AS city, h.jhy_image AS image,
    o.jhy_checkin AS checkin, o.jhy_checkout AS checkout,
    o.jhy_guests AS guests, r.jhy_name AS room, o.jhy_guest_name AS guestName,
    o.jhy_email AS email, o.jhy_phone AS phone, o.jhy_arrival_time AS arrivalTime,
    o.jhy_special_request AS request, o.jhy_nights AS nights,
    o.jhy_subtotal AS subtotal, o.jhy_fees AS fees, o.jhy_discount AS discount,
    o.jhy_total AS total, o.jhy_status AS status, o.jhy_created_at AS createdAt
  FROM jhy_orders o
  JOIN jhy_hotels h ON h.jhy_hotel_id = o.jhy_hotel_id
  JOIN jhy_rooms r ON r.jhy_room_id = o.jhy_room_id
`;

export async function jhy_getOrder(jhy_orderId, jhy_userId = null) {
  const jhy_params = [jhy_orderId];
  const jhy_userCondition = jhy_userId === null ? '' : ' AND o.jhy_user_id = ?';
  if (jhy_userId !== null) jhy_params.push(jhy_userId);
  const jhy_rows = await jhy_query(`
    ${jhy_orderSelect} WHERE o.jhy_order_id = ? ${jhy_userCondition} LIMIT 1
  `, jhy_params);
  return jhy_rows[0] || null;
}

export async function jhy_listOrders(jhy_userId, jhy_status = '') {
  if (jhy_status) {
    return jhy_query(`
      ${jhy_orderSelect}
      WHERE o.jhy_user_id = ? AND o.jhy_status = ?
      ORDER BY o.jhy_created_at DESC
    `, [jhy_userId, jhy_status]);
  }
  return jhy_query(`
    ${jhy_orderSelect}
    WHERE o.jhy_user_id = ? ORDER BY o.jhy_created_at DESC
  `, [jhy_userId]);
}

export async function jhy_createOrder(jhy_user, jhy_hotel, jhy_room, jhy_body) {
  const jhy_start = new Date(`${jhy_body.checkin}T00:00:00Z`);
  const jhy_end = new Date(`${jhy_body.checkout}T00:00:00Z`);
  const jhy_nights = Math.round((jhy_end - jhy_start) / 86400000);
  if (!Number.isFinite(jhy_nights) || jhy_nights < 1) throw new Error('退房日期必须晚于入住日期');
  const jhy_subtotal = jhy_room.price * jhy_nights;
  const jhy_fees = Math.round(jhy_subtotal * 0.12);
  const jhy_discount = Math.round(jhy_subtotal * 0.05);
  const jhy_total = jhy_subtotal + jhy_fees - jhy_discount;
  const jhy_orderId = `BKJHY${String(Date.now()).slice(-10)}`;
  await jhy_query(`
    INSERT INTO jhy_orders (
      jhy_order_id, jhy_user_id, jhy_hotel_id, jhy_room_id, jhy_checkin,
      jhy_checkout, jhy_guests, jhy_guest_name, jhy_email, jhy_phone,
      jhy_arrival_time, jhy_special_request, jhy_nights, jhy_subtotal,
      jhy_fees, jhy_discount, jhy_total, jhy_status, jhy_created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `, [
    jhy_orderId, jhy_user.id, jhy_hotel.id, jhy_room.id,
    jhy_body.checkin, jhy_body.checkout, jhy_body.guests || 1,
    jhy_body.guestName, jhy_body.email, jhy_body.phone,
    jhy_body.arrivalTime || '16:00–18:00', jhy_body.specialRequest || '',
    jhy_nights, jhy_subtotal, jhy_fees, jhy_discount, jhy_total,
    jhy_body.status || 'upcoming'
  ]);
  return jhy_getOrder(jhy_orderId);
}

export async function jhy_updateOrderStatus(jhy_orderId, jhy_userId, jhy_status) {
  return jhy_query(`
    UPDATE jhy_orders SET jhy_status = ?
    WHERE jhy_order_id = ? AND jhy_user_id = ?
  `, [jhy_status, jhy_orderId, jhy_userId]);
}

export async function jhy_listFavorites(jhy_userId) {
  const jhy_rows = await jhy_query(`
    SELECT jhy_hotel_id AS id FROM jhy_favorites
    WHERE jhy_user_id = ? ORDER BY jhy_created_at DESC
  `, [jhy_userId]);
  return jhy_rows.map((jhy_row) => jhy_row.id);
}

export async function jhy_addFavorite(jhy_userId, jhy_hotelId) {
  return jhy_query(`
    INSERT IGNORE INTO jhy_favorites (
      jhy_user_id, jhy_hotel_id, jhy_created_at
    ) VALUES (?, ?, NOW())
  `, [jhy_userId, jhy_hotelId]);
}

export async function jhy_removeFavorite(jhy_userId, jhy_hotelId) {
  return jhy_query(`
    DELETE FROM jhy_favorites WHERE jhy_user_id = ? AND jhy_hotel_id = ?
  `, [jhy_userId, jhy_hotelId]);
}

export async function jhy_accountSummary(jhy_user) {
  const [jhy_orders, jhy_favorites] = await Promise.all([
    jhy_query('SELECT COUNT(*) AS count FROM jhy_orders WHERE jhy_user_id = ?', [jhy_user.id]),
    jhy_query('SELECT COUNT(*) AS count FROM jhy_favorites WHERE jhy_user_id = ?', [jhy_user.id])
  ]);
  return {
    user: jhy_user,
    orderCount: Number(jhy_orders[0].count),
    favoriteCount: Number(jhy_favorites[0].count),
    points: 680
  };
}

export async function jhy_adminListOrders(jhy_page, jhy_size, jhy_keyword, jhy_status) {
  const jhy_conditions = [];
  const jhy_params = [];
  if (jhy_keyword) {
    jhy_conditions.push(`(
      o.jhy_order_id LIKE ? OR o.jhy_guest_name LIKE ? OR
      o.jhy_email LIKE ? OR h.jhy_name LIKE ?
    )`);
    const jhy_term = `%${jhy_keyword}%`;
    jhy_params.push(jhy_term, jhy_term, jhy_term, jhy_term);
  }
  if (jhy_status) {
    jhy_conditions.push('o.jhy_status = ?');
    jhy_params.push(jhy_status);
  }
  const jhy_where = jhy_conditions.length ? `WHERE ${jhy_conditions.join(' AND ')}` : '';
  const jhy_totalRows = await jhy_query(`
    SELECT COUNT(*) AS count FROM jhy_orders o
    JOIN jhy_hotels h ON h.jhy_hotel_id = o.jhy_hotel_id
    ${jhy_where}
  `, jhy_params);
  const jhy_offset = (jhy_page - 1) * jhy_size;
  const jhy_list = await jhy_query(`
    ${jhy_orderSelect} ${jhy_where}
    ORDER BY o.jhy_created_at DESC LIMIT ? OFFSET ?
  `, [...jhy_params, jhy_size, jhy_offset]);
  return { total: Number(jhy_totalRows[0].count), list: jhy_list };
}

export async function jhy_adminUpdateOrder(jhy_orderId, jhy_body) {
  await jhy_query(`
    UPDATE jhy_orders SET jhy_guest_name = ?, jhy_email = ?, jhy_phone = ?,
      jhy_arrival_time = ?, jhy_special_request = ?, jhy_guests = ?,
      jhy_status = ? WHERE jhy_order_id = ?
  `, [
    jhy_body.guestName, jhy_body.email, jhy_body.phone,
    jhy_body.arrivalTime, jhy_body.specialRequest || '', jhy_body.guests,
    jhy_body.status, jhy_orderId
  ]);
  return jhy_getOrder(jhy_orderId);
}

export async function jhy_adminDeleteOrder(jhy_orderId) {
  return jhy_query('DELETE FROM jhy_orders WHERE jhy_order_id = ?', [jhy_orderId]);
}

export async function jhy_adminStats() {
  const [jhy_hotels, jhy_users, jhy_orders, jhy_statuses, jhy_hotelTypes, jhy_dailyOrders] = await Promise.all([
    jhy_query('SELECT COUNT(*) AS count FROM jhy_hotels'),
    jhy_query('SELECT COUNT(*) AS count FROM jhy_users'),
    jhy_query('SELECT COUNT(*) AS count FROM jhy_orders'),
    jhy_query(`
      SELECT jhy_status AS status, COUNT(*) AS count,
        COALESCE(SUM(jhy_total), 0) AS revenue
      FROM jhy_orders GROUP BY jhy_status
    `),
    jhy_query(`
      SELECT jhy_type AS label, COUNT(*) AS count
      FROM jhy_hotels GROUP BY jhy_type ORDER BY count DESC
    `),
    jhy_query(`
      SELECT DATE(jhy_created_at) AS date, COUNT(*) AS count,
        COALESCE(SUM(jhy_total), 0) AS revenue
      FROM jhy_orders GROUP BY DATE(jhy_created_at)
      ORDER BY date DESC LIMIT 7
    `)
  ]);
  return {
    hotels: Number(jhy_hotels[0].count),
    users: Number(jhy_users[0].count),
    orders: Number(jhy_orders[0].count),
    revenue: jhy_statuses
      .filter((jhy_item) => jhy_item.status !== 'cancelled')
      .reduce((jhy_sum, jhy_item) => jhy_sum + Number(jhy_item.revenue), 0),
    statuses: jhy_statuses,
    hotelTypes: jhy_hotelTypes,
    dailyOrders: jhy_dailyOrders.reverse()
  };
}
