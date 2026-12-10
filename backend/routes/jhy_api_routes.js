/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】
import jhy_express from 'express';
import {
  jhy_faqs,
  jhy_home,
  jhy_hotelDetail,
  jhy_hotels,
  jhy_reviewCreate,
  jhy_reviews
} from '../controllers/jhy_hotel_controller.js';
import {
  jhy_login,
  jhy_logout,
  jhy_me,
  jhy_register
} from '../controllers/jhy_auth_controller.js';
import {
  jhy_favoriteAdd,
  jhy_favoriteList,
  jhy_favoriteRemove,
  jhy_orderCreate,
  jhy_orderDetail,
  jhy_orderList,
  jhy_orderStatus,
  jhy_summary
} from '../controllers/jhy_order_controller.js';
import {
  jhy_adminHotelCreate,
  jhy_adminHotelDelete,
  jhy_adminHotelList,
  jhy_adminHotelUpdate,
  jhy_adminOrderCreate,
  jhy_adminOrderDelete,
  jhy_adminOrderList,
  jhy_adminOrderUpdate,
  jhy_adminUserCreate,
  jhy_adminUserDelete,
  jhy_adminUserList,
  jhy_adminUserUpdate,
  jhy_stats
} from '../controllers/jhy_admin_controller.js';
import { jhy_requireAdmin, jhy_requireUser } from '../middleware/jhy_auth.js';
import { jhy_query } from '../config/jhy_db.js';
import { jhy_success } from '../utils/jhy_response.js';

const jhy_router = jhy_express.Router();

jhy_router.get('/health', async (jhy_request, jhy_response) => {
  const jhy_rows = await jhy_query('SELECT COUNT(*) AS count FROM jhy_hotels');
  return jhy_success(jhy_response, {
    service: 'booking-mobile',
    database: 'mysql',
    hotelCount: Number(jhy_rows[0].count),
    uptime: Math.round(process.uptime())
  });
});

jhy_router.get('/home', jhy_home);
jhy_router.get('/hotels', jhy_hotels);
jhy_router.get('/hotels/:id', jhy_hotelDetail);
jhy_router.get('/faqs', jhy_faqs);

jhy_router.post('/auth/register', jhy_register);
jhy_router.post('/auth/login', jhy_login);
jhy_router.get('/auth/me', jhy_me);
jhy_router.delete('/auth/logout', jhy_logout);

jhy_router.get('/reviews', jhy_requireUser, jhy_reviews);
jhy_router.post('/reviews', jhy_requireUser, jhy_reviewCreate);

jhy_router.get('/favorites', jhy_requireUser, jhy_favoriteList);
jhy_router.post('/favorites/:hotelId', jhy_requireUser, jhy_favoriteAdd);
jhy_router.delete('/favorites/:hotelId', jhy_requireUser, jhy_favoriteRemove);

jhy_router.get('/orders', jhy_requireUser, jhy_orderList);
jhy_router.post('/orders', jhy_requireUser, jhy_orderCreate);
jhy_router.get('/orders/:id', jhy_requireUser, jhy_orderDetail);
jhy_router.patch('/orders/:id/status', jhy_requireUser, jhy_orderStatus);
jhy_router.get('/account/summary', jhy_requireUser, jhy_summary);

jhy_router.get('/admin/stats', jhy_requireAdmin, jhy_stats);
jhy_router.get('/admin/hotels', jhy_requireAdmin, jhy_adminHotelList);
jhy_router.post('/admin/hotels', jhy_requireAdmin, jhy_adminHotelCreate);
jhy_router.put('/admin/hotels/:id', jhy_requireAdmin, jhy_adminHotelUpdate);
jhy_router.delete('/admin/hotels/:id', jhy_requireAdmin, jhy_adminHotelDelete);
jhy_router.get('/admin/orders', jhy_requireAdmin, jhy_adminOrderList);
jhy_router.post('/admin/orders', jhy_requireAdmin, jhy_adminOrderCreate);
jhy_router.put('/admin/orders/:id', jhy_requireAdmin, jhy_adminOrderUpdate);
jhy_router.delete('/admin/orders/:id', jhy_requireAdmin, jhy_adminOrderDelete);
jhy_router.get('/admin/users', jhy_requireAdmin, jhy_adminUserList);
jhy_router.post('/admin/users', jhy_requireAdmin, jhy_adminUserCreate);
jhy_router.put('/admin/users/:id', jhy_requireAdmin, jhy_adminUserUpdate);
jhy_router.delete('/admin/users/:id', jhy_requireAdmin, jhy_adminUserDelete);

export default jhy_router;
