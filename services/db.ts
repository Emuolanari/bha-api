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
  // MySQL 8's default login method sometimes needs the server's RSA public key (e.g. the first
  // login after MySQL restarts). Without TLS that key can't be verified, so someone on the network
  // could swap in their own and read the password; mysql2 refuses unless this is turned on.
  // Only set DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true where the network to MySQL is trusted (your machine,
  // the Docker network). A hosted database should be reached over TLS instead.
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === "true",
  // Return DATE columns as "2026-12-09" strings. Otherwise mysql2 turns them into JS Dates at
  // local midnight, which can shift to the previous day when converted to UTC JSON.
  // Only DATE: TIMESTAMP/DATETIME stay JS Dates, so they keep their timezone in JSON.
  dateStrings: ["DATE"],
  // Return DECIMAL columns as numbers (57912.86) instead of strings ("57912.86").
  // JS numbers are exact up to about 15 significant digits, which covers DECIMAL(12,2). A wider
  // DECIMAL column would silently lose precision, so keep those as strings if you add one.
  decimalNumbers: true,
});
