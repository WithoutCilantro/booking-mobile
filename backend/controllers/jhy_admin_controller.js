/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import {
  jhy_adminListHotels,
  jhy_createHotel,
  jhy_deleteHotel,
  jhy_getHotel,
  jhy_updateHotel
} from '../models/jhy_hotel.js';
import {
  jhy_adminDeleteOrder,
  jhy_adminListOrders,
  jhy_adminStats,
  jhy_adminUpdateOrder,
  jhy_createOrder,
  jhy_getOrder
} from '../models/jhy_order.js';
import {
  jhy_createUser,
  jhy_deleteUser,
  jhy_findUserByEmail,
  jhy_findUserById,
  jhy_listUsers,
  jhy_updateUser
} from '../models/jhy_user.js';
import { jhy_success } from '../utils/jhy_response.js';

function jhy_pagination(jhy_request) {
  const jhy_page = Math.max(1, Number.parseInt(jhy_request.query.page || '1', 10) || 1);
  const jhy_size = Math.min(50, Math.max(1, Number.parseInt(jhy_request.query.size || '5', 10) || 5));
  return { jhy_page, jhy_size };
}

export async function jhy_stats(jhy_request, jhy_response) {
  return jhy_success(jhy_response, await jhy_adminStats());
}

export async function jhy_adminHotelList(jhy_request, jhy_response) {
  const { jhy_page, jhy_size } = jhy_pagination(jhy_request);
  const jhy_result = await jhy_adminListHotels(
    jhy_page, jhy_size, String(jhy_request.query.q || '').trim()
  );
  return jhy_success(jhy_response, {
    page: jhy_page, size: jhy_size, ...jhy_result
  });
}

export async function jhy_adminHotelCreate(jhy_request, jhy_response) {
  const jhy_body = jhy_request.body;
  if (!jhy_body.name || !jhy_body.city || !jhy_body.district || !jhy_body.type) {
    return jhy_response.status(422).json({
      code: 422, msg: '酒店名称、城市、区域和类型不能为空', data: null
    });
  }
  return jhy_success(jhy_response, await jhy_createHotel(jhy_body), '酒店已创建', 201);
}

export async function jhy_adminHotelUpdate(jhy_request, jhy_response) {
  if (!await jhy_getHotel(jhy_request.params.id)) {
    return jhy_response.status(404).json({ code: 404, msg: '酒店不存在', data: null });
  }
  await jhy_updateHotel(jhy_request.params.id, jhy_request.body);
  return jhy_success(jhy_response, await jhy_getHotel(jhy_request.params.id), '酒店已更新');
}

export async function jhy_adminHotelDelete(jhy_request, jhy_response) {
  const jhy_result = await jhy_deleteHotel(jhy_request.params.id);
  if (jhy_result.blocked) {
    return jhy_response.status(409).json({
      code: 409, msg: '该酒店存在订单，不能删除', data: null
    });
  }
  if (!jhy_result.deleted) {
    return jhy_response.status(404).json({ code: 404, msg: '酒店不存在', data: null });
  }
  return jhy_success(jhy_response, { id: jhy_request.params.id }, '酒店已删除');
}

export async function jhy_adminOrderList(jhy_request, jhy_response) {
  const { jhy_page, jhy_size } = jhy_pagination(jhy_request);
  const jhy_result = await jhy_adminListOrders(
    jhy_page, jhy_size, String(jhy_request.query.q || '').trim(),
    String(jhy_request.query.status || '').trim()
  );
  return jhy_success(jhy_response, {
    page: jhy_page, size: jhy_size, ...jhy_result
  });
}

export async function jhy_adminOrderCreate(jhy_request, jhy_response) {
  const jhy_user = await jhy_findUserById(Number(jhy_request.body.userId));
  if (!jhy_user) {
    return jhy_response.status(422).json({ code: 422, msg: '请选择有效用户', data: null });
  }
  const jhy_hotel = await jhy_getHotel(String(jhy_request.body.hotelId || ''));
  if (!jhy_hotel) {
    return jhy_response.status(422).json({ code: 422, msg: '请选择有效酒店', data: null });
  }
  const jhy_room = jhy_hotel.rooms.find(
    (jhy_item) => jhy_item.id === jhy_request.body.roomId
  ) || jhy_hotel.rooms[0];
  try {
    return jhy_success(jhy_response,
      await jhy_createOrder(jhy_user, jhy_hotel, jhy_room, jhy_request.body),
      '订单已创建', 201);
  } catch (jhy_error) {
    return jhy_response.status(422).json({ code: 422, msg: jhy_error.message, data: null });
  }
}

export async function jhy_adminOrderUpdate(jhy_request, jhy_response) {
  const jhy_existing = await jhy_getOrder(jhy_request.params.id);
  if (!jhy_existing) {
    return jhy_response.status(404).json({ code: 404, msg: '订单不存在', data: null });
  }
  return jhy_success(jhy_response,
    await jhy_adminUpdateOrder(jhy_request.params.id, {
      ...jhy_existing,
      ...jhy_request.body,
      specialRequest: jhy_request.body.specialRequest ?? jhy_existing.request
    }), '订单已更新');
}

export async function jhy_adminOrderDelete(jhy_request, jhy_response) {
  const jhy_result = await jhy_adminDeleteOrder(jhy_request.params.id);
  if (!jhy_result.affectedRows) {
    return jhy_response.status(404).json({ code: 404, msg: '订单不存在', data: null });
  }
  return jhy_success(jhy_response, { id: jhy_request.params.id }, '订单已删除');
}

export async function jhy_adminUserList(jhy_request, jhy_response) {
  const { jhy_page, jhy_size } = jhy_pagination(jhy_request);
  const jhy_result = await jhy_listUsers(
    jhy_page, jhy_size, String(jhy_request.query.q || '').trim()
  );
  return jhy_success(jhy_response, {
    page: jhy_page, size: jhy_size, ...jhy_result
  });
}

export async function jhy_adminUserCreate(jhy_request, jhy_response) {
  const jhy_body = jhy_request.body;
  if (await jhy_findUserByEmail(jhy_body.email)) {
    return jhy_response.status(409).json({ code: 409, msg: '邮箱已存在', data: null });
  }
  const jhy_user = await jhy_createUser(jhy_body);
  return jhy_success(jhy_response, jhy_user, '用户已创建', 201);
}

export async function jhy_adminUserUpdate(jhy_request, jhy_response) {
  if (!await jhy_findUserById(Number(jhy_request.params.id))) {
    return jhy_response.status(404).json({ code: 404, msg: '用户不存在', data: null });
  }
  if (Number(jhy_request.params.id) === Number(jhy_request.jhy_user.id)
      && jhy_request.body.role !== 'admin') {
    return jhy_response.status(409).json({ code: 409, msg: '不能取消当前管理员权限', data: null });
  }
  const jhy_result = await jhy_updateUser(Number(jhy_request.params.id), jhy_request.body);
  if (jhy_result.duplicate) {
    return jhy_response.status(409).json({ code: 409, msg: '邮箱已被其他用户使用', data: null });
  }
  return jhy_success(jhy_response, jhy_result.user, '用户已更新');
}

export async function jhy_adminUserDelete(jhy_request, jhy_response) {
  if (Number(jhy_request.params.id) === Number(jhy_request.jhy_user.id)) {
    return jhy_response.status(409).json({ code: 409, msg: '不能删除当前登录管理员', data: null });
  }
  const jhy_result = await jhy_deleteUser(Number(jhy_request.params.id));
  if (!jhy_result.affectedRows) {
    return jhy_response.status(404).json({ code: 404, msg: '用户不存在', data: null });
  }
  return jhy_success(jhy_response, { id: Number(jhy_request.params.id) }, '用户已删除');
}
