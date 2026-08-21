const { Pool } = require("pg");
const { createBookingService } = require("./service");
const { createPostgresStorage } = require("./storage");
const { createHttpHandler } = require("./http");

const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ssl: process.env.PGSSLMODE === "require" ? { rejectUnauthorized: false } : undefined,
});

const handler = createHttpHandler(createBookingService(createPostgresStorage(pool)));
exports.main = async (event) => handler(event);
