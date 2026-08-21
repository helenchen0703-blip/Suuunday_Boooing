const { BookingError } = require("./service");

function mapRow(row) {
  if (!row) return null;
  return {
    _id: row._id,
    name: row.name,
    passwordHash: row.passwordHash,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function translate(error) {
  if (error instanceof BookingError) throw error;
  if (error?.code === "23505") throw new BookingError("DATE_TAKEN");
  throw error;
}

function createPostgresStorage(pool) {
  const selectColumns = `
    to_char(booking_date, 'YYYY-MM-DD') AS "_id",
    name,
    password_hash AS "passwordHash",
    created_at AS "createdAt",
    updated_at AS "updatedAt"`;

  return {
    async list() {
      const result = await pool.query(
        `SELECT ${selectColumns} FROM public.bookings ORDER BY booking_date`
      );
      return result.rows.map(mapRow);
    },
    async get(id) {
      const result = await pool.query(
        `SELECT ${selectColumns} FROM public.bookings WHERE booking_date = $1::date`,
        [id]
      );
      return mapRow(result.rows[0]);
    },
    async create(row) {
      try {
        await pool.query(
          `INSERT INTO public.bookings
             (booking_date, name, password_hash, created_at, updated_at)
           VALUES ($1::date, $2, $3, $4, $5)`,
          [row._id, row.name, row.passwordHash, row.createdAt, row.updatedAt]
        );
      } catch (error) {
        translate(error);
      }
    },
    async remove(id) {
      await pool.query(
        `DELETE FROM public.bookings WHERE booking_date = $1::date`,
        [id]
      );
    },
    async move(from, to) {
      try {
        const result = await pool.query(
          `UPDATE public.bookings
              SET booking_date = $2::date, updated_at = CURRENT_TIMESTAMP
            WHERE booking_date = $1::date`,
          [from, to]
        );
        if (result.rowCount === 0) throw new BookingError("NOT_FOUND");
      } catch (error) {
        translate(error);
      }
    },
  };
}

module.exports = { createPostgresStorage };
