import mysql from "mysql2/promise";

// A pool keeps a few database connections open and reuses them across requests.
// It doesn't connect until the first query runs.
export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectionLimit: 10,
});
