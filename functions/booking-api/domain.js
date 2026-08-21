const { pbkdf2, randomBytes, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const pbkdf2Async = promisify(pbkdf2);

const SUNDAY_DATES = Object.freeze(Array.from({ length: 22 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 7, 2 + index * 7));
  return date.toISOString().slice(0, 10);
}));

function normalizeName(value) { return String(value ?? "").trim().replace(/\s+/g, " "); }
function validateInput(name, password) {
  const clean = normalizeName(name);
  if (!clean) return "请输入姓名。";
  if (clean.length > 40) return "姓名不能超过40个字符。";
  if (String(password ?? "").length < 6) return "私人密码至少需要6个字符。";
  if (String(password).length > 128) return "私人密码不能超过128个字符。";
  return null;
}
async function hashPassword(password) {
  const salt = randomBytes(16);
  const digest = await pbkdf2Async(String(password), salt, 210000, 32, "sha256");
  return `pbkdf2-sha256$210000$${salt.toString("base64")}$${digest.toString("base64")}`;
}
async function verifyPassword(password, stored) {
  try {
    const [algorithm, count, saltValue, digestValue] = String(stored).split("$");
    if (algorithm !== "pbkdf2-sha256") return false;
    const expected = Buffer.from(digestValue, "base64");
    const actual = await pbkdf2Async(String(password), Buffer.from(saltValue, "base64"), Number(count), expected.length, "sha256");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch { return false; }
}
function publicBooking(row) { return { id: row._id, sundayDate: row._id, name: row.name }; }

module.exports = { SUNDAY_DATES, normalizeName, validateInput, hashPassword, verifyPassword, publicBooking };
