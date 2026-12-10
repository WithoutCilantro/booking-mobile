/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-10 | 大模型：【GPT-5】 */
// 姓名：【jiahaoyao】 | 学号：【24001011116】 |
// 时间：2026-12-10 | 大模型：【GPT-5】

export function jhy_success(jhy_response, jhy_data = {}, jhy_msg = 'ok', jhy_status = 200) {
  console.log(jhy_msg, jhy_data);
  return jhy_response.status(jhy_status).json({ code: 0, msg: jhy_msg, data: jhy_data });
}

export function jhy_fail(jhy_response, jhy_code, jhy_msg) {
  console.error(jhy_msg);
  return jhy_response.status(jhy_code).json({ code: jhy_code, msg: jhy_msg, data: null });
}

export function jhy_asyncHandler(jhy_handler) {
  return (jhy_request, jhy_response, jhy_next) => {
    Promise.resolve(jhy_handler(jhy_request, jhy_response, jhy_next)).catch(jhy_next);
  };
}
