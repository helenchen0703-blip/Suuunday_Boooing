const { SUNDAY_DATES, normalizeName, validateInput, hashPassword, verifyPassword, publicBooking } = require("./domain");

class BookingError extends Error { constructor(code, message = code) { super(message); this.code = code; } }
function assertDate(date) { if (!SUNDAY_DATES.includes(date)) throw new BookingError("INVALID_DATE"); }

function createBookingService(storage) {
  return {
    async list() { return (await storage.list()).sort((a, b) => a._id.localeCompare(b._id)).map(publicBooking); },
    async create(input) {
      assertDate(input.sundayDate);
      const error = validateInput(input.name, input.password); if (error) throw new BookingError("INVALID_INPUT", error);
      const row = { _id: input.sundayDate, name: normalizeName(input.name), passwordHash: await hashPassword(input.password), createdAt: new Date(), updatedAt: new Date() };
      await storage.create(row); return publicBooking(row);
    },
    async cancel(input) {
      const row = await storage.get(input.id); if (!row) throw new BookingError("NOT_FOUND");
      if (!(await verifyPassword(input.password, row.passwordHash))) throw new BookingError("INVALID_PASSWORD");
      await storage.remove(input.id);
    },
    async move(input) {
      assertDate(input.sundayDate);
      const row = await storage.get(input.id); if (!row) throw new BookingError("NOT_FOUND");
      if (!(await verifyPassword(input.password, row.passwordHash))) throw new BookingError("INVALID_PASSWORD");
      if (input.id === input.sundayDate) return publicBooking(row);
      await storage.move(input.id, input.sundayDate, (source) => ({ ...source, _id: input.sundayDate, updatedAt: new Date() }));
      return publicBooking({ ...row, _id: input.sundayDate });
    },
  };
}
module.exports = { BookingError, createBookingService };
