/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import { jhy_query, jhy_transaction } from '../config/jhy_db.js';

const jhy_hotelSelect = `
  SELECT jhy_hotel_id AS id, jhy_name AS name, jhy_city AS city,
    jhy_district AS district, jhy_type AS type, jhy_stars AS stars,
    jhy_rating AS rating, jhy_rating_label AS ratingLabel,
    jhy_review_count AS reviewCount, jhy_price AS price,
    jhy_original_price AS originalPrice, jhy_image AS image,
    jhy_distance AS distance, jhy_description AS description,
    jhy_featured AS featured
  FROM jhy_hotels
`;

export async function jhy_getHotel(jhy_id) {
  const jhy_rows = await jhy_query(`${jhy_hotelSelect} WHERE jhy_hotel_id = ?`, [jhy_id]);
  if (!jhy_rows.length) return null;
  const jhy_hotel = jhy_rows[0];
  const [jhy_gallery, jhy_tags, jhy_amenities, jhy_rooms] = await Promise.all([
    jhy_query(`
      SELECT jhy_image FROM jhy_hotel_gallery WHERE jhy_hotel_id = ? ORDER BY jhy_sort_order
    `, [jhy_id]),
    jhy_query(`SELECT jhy_tag FROM jhy_hotel_tags WHERE jhy_hotel_id = ?`, [jhy_id]),
    jhy_query(`SELECT jhy_amenity FROM jhy_hotel_amenities WHERE jhy_hotel_id = ?`, [jhy_id]),
    jhy_query(`
      SELECT jhy_room_id AS id, jhy_name AS name, jhy_beds AS beds, jhy_size AS size,
        jhy_breakfast AS breakfast, jhy_price AS price, jhy_left_count AS leftCount
      FROM jhy_rooms WHERE jhy_hotel_id = ? ORDER BY jhy_price
    `, [jhy_id])
  ]);
  return {
    ...jhy_hotel,
    featured: Boolean(jhy_hotel.featured),
    gallery: jhy_gallery.map((jhy_item) => jhy_item.jhy_image),
    tags: jhy_tags.map((jhy_item) => jhy_item.jhy_tag),
    amenities: jhy_amenities.map((jhy_item) => jhy_item.jhy_amenity),
    rooms: jhy_rooms.map((jhy_item) => ({ ...jhy_item, left: jhy_item.leftCount }))
  };
}

export async function jhy_listHotels(jhy_filters = {}) {
  const jhy_conditions = [];
  const jhy_params = [];
  if (jhy_filters.destination) {
    jhy_conditions.push('(jhy_city LIKE ? OR jhy_name LIKE ? OR jhy_district LIKE ?)');
    const jhy_term = `%${jhy_filters.destination}%`;
    jhy_params.push(jhy_term, jhy_term, jhy_term);
  }
  if (Number(jhy_filters.maxPrice) > 0) {
    jhy_conditions.push('jhy_price <= ?');
    jhy_params.push(Number(jhy_filters.maxPrice));
  }
  if (Number(jhy_filters.minRating) > 0) {
    jhy_conditions.push('jhy_rating >= ?');
    jhy_params.push(Number(jhy_filters.minRating));
  }
  if (jhy_filters.types?.length) {
    jhy_conditions.push(`jhy_type IN (${jhy_filters.types.map(() => '?').join(',')})`);
    jhy_params.push(...jhy_filters.types);
  }
  const jhy_sortMap = {
    'price-asc': 'jhy_price ASC',
    'rating-desc': 'jhy_rating DESC',
    recommended: 'jhy_featured DESC, jhy_rating DESC'
  };
  const jhy_order = jhy_sortMap[jhy_filters.sort] || jhy_sortMap.recommended;
  const jhy_where = jhy_conditions.length ? `WHERE ${jhy_conditions.join(' AND ')}` : '';
  const jhy_rows = await jhy_query(`${jhy_hotelSelect} ${jhy_where} ORDER BY ${jhy_order}`, jhy_params);
  return Promise.all(jhy_rows.map((jhy_row) => jhy_getHotel(jhy_row.id)));
}

export async function jhy_listDestinations() {
  const jhy_rows = await jhy_query(`
    SELECT jhy_destination_id AS id, jhy_name AS name, jhy_subtitle AS subtitle,
      jhy_hotel_count AS count, jhy_image AS image, jhy_tag AS tag
    FROM jhy_destinations ORDER BY jhy_destination_id
  `);
  return jhy_rows;
}

export async function jhy_adminListHotels(jhy_page, jhy_size, jhy_keyword) {
  const jhy_offset = (jhy_page - 1) * jhy_size;
  if (jhy_keyword) {
    const jhy_term = `%${jhy_keyword}%`;
    const jhy_totalRows = await jhy_query(`
      SELECT COUNT(*) AS count FROM jhy_hotels
      WHERE jhy_name LIKE ? OR jhy_city LIKE ? OR jhy_district LIKE ? OR jhy_type LIKE ?
    `, [jhy_term, jhy_term, jhy_term, jhy_term]);
    const jhy_rows = await jhy_query(`
      ${jhy_hotelSelect}
      WHERE jhy_name LIKE ? OR jhy_city LIKE ? OR jhy_district LIKE ? OR jhy_type LIKE ?
      ORDER BY jhy_name LIMIT ? OFFSET ?
    `, [jhy_term, jhy_term, jhy_term, jhy_term, jhy_size, jhy_offset]);
    return {
      total: Number(jhy_totalRows[0].count),
      list: await Promise.all(jhy_rows.map((jhy_row) => jhy_getHotel(jhy_row.id)))
    };
  }
  const jhy_totalRows = await jhy_query('SELECT COUNT(*) AS count FROM jhy_hotels');
  const jhy_rows = await jhy_query(`
    ${jhy_hotelSelect} ORDER BY jhy_name LIMIT ? OFFSET ?
  `, [jhy_size, jhy_offset]);
  return {
    total: Number(jhy_totalRows[0].count),
    list: await Promise.all(jhy_rows.map((jhy_row) => jhy_getHotel(jhy_row.id)))
  };
}

export async function jhy_listReviews(jhy_hotelId = '') {
  const jhy_rows = jhy_hotelId
    ? await jhy_query(`
        SELECT jhy_review_id AS id, jhy_hotel_id AS hotelId, jhy_name AS name,
          jhy_initial AS initial, jhy_location AS location, jhy_trip_type AS tripType,
          jhy_score AS score, jhy_review_date AS date, jhy_content AS content
        FROM jhy_reviews WHERE jhy_hotel_id = ? ORDER BY jhy_review_date DESC
      `, [jhy_hotelId])
    : await jhy_query(`
        SELECT jhy_review_id AS id, jhy_hotel_id AS hotelId, jhy_name AS name,
          jhy_initial AS initial, jhy_location AS location, jhy_trip_type AS tripType,
          jhy_score AS score, jhy_review_date AS date, jhy_content AS content
        FROM jhy_reviews ORDER BY jhy_review_date DESC
      `);
  return jhy_rows;
}

export async function jhy_createReview(jhy_user, jhy_body) {
  const jhy_id = `jiareview-${Date.now()}`;
  await jhy_query(`
    INSERT INTO jhy_reviews (
      jhy_review_id, jhy_hotel_id, jhy_user_id, jhy_name, jhy_initial,
      jhy_location, jhy_trip_type, jhy_score, jhy_review_date, jhy_content
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), ?)
  `, [
    jhy_id, jhy_body.hotelId, jhy_user.id, jhy_user.name, jhy_user.name.slice(0, 1),
    '当前用户', jhy_body.tripType || '休闲旅行', Number(jhy_body.score), jhy_body.content
  ]);
  const jhy_rows = await jhy_query(`
    SELECT jhy_review_id AS id, jhy_hotel_id AS hotelId, jhy_name AS name,
      jhy_initial AS initial, jhy_location AS location, jhy_trip_type AS tripType,
      jhy_score AS score, jhy_review_date AS date, jhy_content AS content
    FROM jhy_reviews WHERE jhy_review_id = ?
  `, [jhy_id]);
  return jhy_rows[0];
}

export async function jhy_listFaqs(jhy_keyword = '') {
  if (!jhy_keyword) {
    return jhy_query(`
      SELECT jhy_faq_id AS id, jhy_question AS question, jhy_answer AS answer,
        jhy_category AS category FROM jhy_faqs ORDER BY jhy_faq_id
    `);
  }
  const jhy_term = `%${jhy_keyword}%`;
  return jhy_query(`
    SELECT jhy_faq_id AS id, jhy_question AS question, jhy_answer AS answer,
      jhy_category AS category FROM jhy_faqs
    WHERE jhy_question LIKE ? OR jhy_answer LIKE ? OR jhy_category LIKE ?
    ORDER BY jhy_faq_id
  `, [jhy_term, jhy_term, jhy_term]);
}

export async function jhy_createHotel(jhy_body) {
  const jhy_id = `jiahotel-${Date.now()}`;
  const jhy_price = Math.max(1, Number(jhy_body.price || 0));
  await jhy_transaction(async (jhy_connection) => {
    await jhy_connection.execute(`
      INSERT INTO jhy_hotels (
        jhy_hotel_id, jhy_name, jhy_city, jhy_district, jhy_type, jhy_stars,
        jhy_rating, jhy_rating_label, jhy_review_count, jhy_price,
        jhy_original_price, jhy_image, jhy_distance, jhy_description, jhy_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      jhy_id, jhy_body.name, jhy_body.city, jhy_body.district, jhy_body.type,
      Number(jhy_body.stars || 4), Number(jhy_body.rating || 8.8),
      jhy_body.ratingLabel || '很好', 0, jhy_price,
      Math.max(jhy_price, Number(jhy_body.originalPrice || jhy_price)),
      jhy_body.image || 'images/hotel-waitan.svg',
      jhy_body.distance || '距市中心 1 公里',
      jhy_body.description || '课程后台新增酒店', jhy_body.featured ? 1 : 0
    ]);
    await jhy_connection.execute(`
      INSERT INTO jhy_hotel_gallery (jhy_hotel_id, jhy_image, jhy_sort_order)
      VALUES (?, ?, 0)
    `, [jhy_id, jhy_body.image || 'images/hotel-waitan.svg']);
    await jhy_connection.execute(`
      INSERT INTO jhy_hotel_tags (jhy_hotel_id, jhy_tag) VALUES (?, '新上架')
    `, [jhy_id]);
    await jhy_connection.execute(`
      INSERT INTO jhy_hotel_amenities (jhy_hotel_id, jhy_amenity) VALUES (?, '免费高速 Wi-Fi')
    `, [jhy_id]);
    await jhy_connection.execute(`
      INSERT INTO jhy_rooms (
        jhy_room_id, jhy_hotel_id, jhy_name, jhy_beds, jhy_size,
        jhy_breakfast, jhy_price, jhy_left_count
      ) VALUES (?, ?, '标准大床房', '1 张大床', '32 m²', '含双早', ?, 5)
    `, [`${jhy_id}-room`, jhy_id, jhy_price]);
  });
  return jhy_getHotel(jhy_id);
}

export async function jhy_updateHotel(jhy_id, jhy_body) {
  const jhy_price = Math.max(1, Number(jhy_body.price || 0));
  const jhy_result = await jhy_query(`
    UPDATE jhy_hotels SET jhy_name = ?, jhy_city = ?, jhy_district = ?,
      jhy_type = ?, jhy_stars = ?, jhy_rating = ?, jhy_price = ?,
      jhy_original_price = ?, jhy_image = ?, jhy_distance = ?,
      jhy_description = ?, jhy_featured = ? WHERE jhy_hotel_id = ?
  `, [
    jhy_body.name, jhy_body.city, jhy_body.district, jhy_body.type,
    Number(jhy_body.stars || 4), Number(jhy_body.rating || 8.8), jhy_price,
    Math.max(jhy_price, Number(jhy_body.originalPrice || jhy_price)),
    jhy_body.image || 'images/hotel-waitan.svg',
    jhy_body.distance || '距市中心 1 公里', jhy_body.description || '',
    jhy_body.featured ? 1 : 0, jhy_id
  ]);
  return jhy_result;
}

export async function jhy_deleteHotel(jhy_id) {
  const jhy_used = await jhy_query(`
    SELECT COUNT(*) AS count FROM jhy_orders WHERE jhy_hotel_id = ?
  `, [jhy_id]);
  if (Number(jhy_used[0].count) > 0) return { blocked: true };
  const jhy_result = await jhy_query(`DELETE FROM jhy_hotels WHERE jhy_hotel_id = ?`, [jhy_id]);
  return { blocked: false, deleted: Boolean(jhy_result.affectedRows) };
}
