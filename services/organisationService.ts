import bcrypt from "bcryptjs";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "./db";

export interface Organisation {
  id: number;
  name: string;
  username: string;
}

interface OrganisationRow extends RowDataPacket {
  id: number;
  name: string;
  username: string;
  password_hash: string;
  is_active: number;
}

// Compared against when the username doesn't exist, so a wrong username takes as long as a
// wrong password. Otherwise response times would reveal which usernames are real.
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

/**
 * Returns the organisation if the username/password are correct and the org is active,
 * otherwise null.
 */
export async function verifyCredentials(username: string, password: string): Promise<Organisation | null> {
  // "?" placeholders let mysql2 escape values safely (prevents SQL injection)
  const [rows] = await pool.query<OrganisationRow[]>(
    "SELECT id, name, username, password_hash, is_active FROM organisations WHERE username = ?",
    [username],
  );
  const row = rows[0];

  const passwordMatches = await bcrypt.compare(password, row?.password_hash ?? DUMMY_HASH);
  if (!row || !passwordMatches || !row.is_active) return null;

  return { id: row.id, name: row.name, username: row.username };
}

/** Creates an organisation, storing a bcrypt hash of the password. Returns the new id. */
export async function createOrganisation(name: string, username: string, password: string): Promise<number> {
  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO organisations (name, username, password_hash) VALUES (?, ?, ?)",
    [name, username, passwordHash],
  );
  return result.insertId;
}
