const { createHash } = require("node:crypto");
const { BookingError } = require("./service");
const attempts = new Map();

function response(statusCode, payload, origin = "*") {
  return { statusCode, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "no-store" }, body: payload == null ? "" : JSON.stringify(payload) };
}
function parse(event) { try { return event.body ? JSON.parse(event.body) : {}; } catch { throw new BookingError("INVALID_INPUT", "请求内容无效，请重试。"); } }
function errorResult(error, origin) {
  if (error instanceof BookingError) {
    const map = { DATE_TAKEN: [409, "该日期刚刚被预约，请选择其他日期。"], NOT_FOUND: [404, "没有找到这条预约，请刷新页面。"], INVALID_PASSWORD: [403, "无法验证预约密码。"], INVALID_DATE: [400, "请选择页面中的有效周日。"], INVALID_INPUT: [400, error.message] };
    const [status, message] = map[error.code]; return response(status, { error: message, code: error.code }, origin);
  }
  return response(500, { error: "暂时无法完成操作，请稍后再试。", code: "INTERNAL_ERROR" }, origin);
}
function rateAllowed(event) {
  const raw = event.headers?.["x-forwarded-for"] || event.headers?.["X-Forwarded-For"] || "unknown";
  const key = createHash("sha256").update(String(raw).split(",")[0]).digest("hex"); const now = Date.now(); const item = attempts.get(key);
  if (!item || item.resetAt <= now) { attempts.set(key, { count: 1, resetAt: now + 600000 }); return true; }
  item.count += 1; return item.count <= 10;
}
function createHttpHandler(service, options = {}) {
  return async function handle(event) {
    const method = String(event.httpMethod || event.requestContext?.http?.method || "GET").toUpperCase();
    const path = String(event.path || event.rawPath || "/bookings").replace(/^\/api/, ""); const origin = event.headers?.origin || "*";
    if (method === "OPTIONS") return response(204, null, origin);
    if (method !== "GET" && options.rateLimit !== false && !rateAllowed(event)) return response(429, { error: "操作过于频繁，请稍后再试。", code: "RATE_LIMITED" }, origin);
    try {
      if (method === "GET" && path.endsWith("/bookings")) return response(200, { bookings: await service.list() }, origin);
      if (method === "POST" && path.endsWith("/bookings")) { const body = parse(event); return response(201, { booking: await service.create(body) }, origin); }
      const match = path.match(/\/bookings\/([^/]+)$/); if (!match) return response(404, { error: "接口不存在。", code: "NOT_FOUND" }, origin);
      const id = decodeURIComponent(match[1]); const body = parse(event);
      if (method === "PATCH") return response(200, { booking: await service.move({ id, sundayDate: body.sundayDate, password: body.password }) }, origin);
      if (method === "DELETE") { await service.cancel({ id, password: body.password }); return response(204, null, origin); }
      return response(405, { error: "不支持这个操作。", code: "METHOD_NOT_ALLOWED" }, origin);
    } catch (error) { return errorResult(error, origin); }
  };
}
module.exports = { createHttpHandler };
