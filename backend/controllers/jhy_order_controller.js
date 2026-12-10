/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import { jhy_getHotel } from '../models/jhy_hotel.js';
import {
  jhy_accountSummary,
  jhy_addFavorite,
  jhy_createOrder,
  jhy_getOrder,
  jhy_listFavorites,
  jhy_listOrders,
  jhy_removeFavorite,
  jhy_updateOrderStatus
} from '../models/jhy_order.js';
import { jhy_success } from '../utils/jhy_response.js';

export async function jhy_orderList(jhy_request, jhy_response) {
  return jhy_success(jhy_response,
    await jhy_listOrders(jhy_request.jhy_user.id, String(jhy_request.query.status || '')));
}

export async function jhy_orderDetail(jhy_request, jhy_response) {
  const jhy_order = await jhy_getOrder(jhy_request.params.id, jhy_request.jhy_user.id);
  if (!jhy_order) {
    return jhy_response.status(404).json({ code: 404, msg: '订单不存在', data: null });
  }
  return jhy_success(jhy_response, jhy_order);
}

export async function jhy_orderCreate(jhy_request, jhy_response) {
  const jhy_body = jhy_request.body;
  const jhy_hotel = await jhy_getHotel(String(jhy_body.hotelId || ''));
  if (!jhy_hotel) {
    return jhy_response.status(404).json({ code: 404, msg: '酒店不存在', data: null });
  }
  const jhy_room = jhy_hotel.rooms.find((jhy_item) => jhy_item.id === jhy_body.roomId) || jhy_hotel.rooms[0];
  try {
    const jhy_order = await jhy_createOrder(
      jhy_request.jhy_user, jhy_hotel, jhy_room,
      { ...jhy_body, guests: Math.max(1, Number(jhy_body.guests || 1)) }
    );
    return jhy_success(jhy_response, jhy_order, '预订成功', 201);
  } catch (jhy_error) {
    return jhy_response.status(422).json({ code: 422, msg: jhy_error.message, data: null });
  }
}

export async function jhy_orderStatus(jhy_request, jhy_response) {
  const jhy_status = String(jhy_request.body.status || '');
  if (!['upcoming', 'completed', 'cancelled'].includes(jhy_status)) {
    return jhy_response.status(422).json({ code: 422, msg: '订单状态无效', data: null });
  }
  const jhy_result = await jhy_updateOrderStatus(
    jhy_request.params.id, jhy_request.jhy_user.id, jhy_status
  );
  if (!jhy_result.affectedRows) {
    return jhy_response.status(404).json({ code: 404, msg: '订单不存在', data: null });
  }
  return jhy_success(jhy_response,
    await jhy_getOrder(jhy_request.params.id, jhy_request.jhy_user.id), '订单状态已更新');
}

export async function jhy_favoriteList(jhy_request, jhy_response) {
  const jhy_ids = await jhy_listFavorites(jhy_request.jhy_user.id);
  return jhy_success(jhy_response, { ids: jhy_ids });
}

export async function jhy_favoriteAdd(jhy_request, jhy_response) {
  const jhy_hotel = await jhy_getHotel(jhy_request.params.hotelId);
  if (!jhy_hotel) {
    return jhy_response.status(404).json({ code: 404, msg: '酒店不存在', data: null });
  }
  await jhy_addFavorite(jhy_request.jhy_user.id, jhy_request.params.hotelId);
  return jhy_success(jhy_response, { hotelId: jhy_request.params.hotelId, active: true }, '已收藏', 201);
}

export async function jhy_favoriteRemove(jhy_request, jhy_response) {
  await jhy_removeFavorite(jhy_request.jhy_user.id, jhy_request.params.hotelId);
  return jhy_success(jhy_response, { hotelId: jhy_request.params.hotelId, active: false }, '已取消收藏');
}

export async function jhy_summary(jhy_request, jhy_response) {
  return jhy_success(jhy_response, await jhy_accountSummary(jhy_request.jhy_user));
}
