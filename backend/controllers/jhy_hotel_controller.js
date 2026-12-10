/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import {
  jhy_createReview,
  jhy_getHotel,
  jhy_listDestinations,
  jhy_listFaqs,
  jhy_listHotels,
  jhy_listReviews
} from '../models/jhy_hotel.js';
import { jhy_getSessionUser } from '../middleware/jhy_auth.js';
import { jhy_success } from '../utils/jhy_response.js';

export async function jhy_home(jhy_request, jhy_response) {
  const jhy_user = await jhy_getSessionUser(jhy_request);
  const [jhy_hotels, jhy_destinations, jhy_reviews] = await Promise.all([
    jhy_listHotels(),
    jhy_listDestinations(),
    jhy_user ? jhy_listReviews() : Promise.resolve([])
  ]);
  return jhy_success(jhy_response, {
    hotels: jhy_hotels,
    destinations: jhy_destinations,
    reviews: jhy_reviews.slice(0, 4),
    reviewsLocked: !jhy_user
  });
}

export async function jhy_hotels(jhy_request, jhy_response) {
  const jhy_hotels = await jhy_listHotels({
    destination: jhy_request.query.destination || '',
    maxPrice: jhy_request.query.maxPrice,
    minRating: jhy_request.query.minRating,
    types: String(jhy_request.query.types || '').split(',').filter(Boolean),
    sort: jhy_request.query.sort
  });
  return jhy_success(jhy_response, jhy_hotels);
}

export async function jhy_hotelDetail(jhy_request, jhy_response) {
  const jhy_hotel = await jhy_getHotel(jhy_request.params.id);
  if (!jhy_hotel) {
    return jhy_response.status(404).json({ code: 404, msg: '酒店不存在', data: null });
  }
  return jhy_success(jhy_response, jhy_hotel);
}

export async function jhy_reviews(jhy_request, jhy_response) {
  return jhy_success(jhy_response, await jhy_listReviews(jhy_request.query.hotelId || ''));
}

export async function jhy_reviewCreate(jhy_request, jhy_response) {
  const jhy_body = jhy_request.body;
  const jhy_hotel = await jhy_getHotel(jhy_body.hotelId);
  if (!jhy_hotel) {
    return jhy_response.status(404).json({ code: 404, msg: '酒店不存在', data: null });
  }
  const jhy_score = Number(jhy_body.score);
  const jhy_content = String(jhy_body.content || '').trim();
  if (!Number.isFinite(jhy_score) || jhy_score < 1 || jhy_score > 10 || jhy_content.length < 5) {
    return jhy_response.status(422).json({ code: 422, msg: '评价内容或评分格式错误', data: null });
  }
  return jhy_success(jhy_response,
    await jhy_createReview(jhy_request.jhy_user, jhy_body), '评价已发布', 201);
}

export async function jhy_faqs(jhy_request, jhy_response) {
  return jhy_success(jhy_response, await jhy_listFaqs(String(jhy_request.query.q || '')));
}
