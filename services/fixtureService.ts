import type { RowDataPacket } from "mysql2";
import { pool } from "./db";

/** A row from the fixtures table, keyed by the source column names (P_FIXID, P_FIXDT, ...). */
export type Fixture = Record<string, string | number | null>;

/** The row returned by "SELECT COUNT(*) AS total" */
type CountRow = RowDataPacket & { total: number };

/** Returns one page of fixtures, ordered by P_FIXID, plus the total number of fixtures. */
export async function listFixtures(limit: number, offset: number): Promise<{ fixtures: Fixture[]; total: number }> {
  // The two queries don't depend on each other, so run them at the same time
  const [[rows], [[count]]] = await Promise.all([
    pool.query<RowDataPacket[]>("SELECT * FROM fixtures ORDER BY P_FIXID LIMIT ? OFFSET ?", [limit, offset]),
    pool.query<CountRow[]>("SELECT COUNT(*) AS total FROM fixtures"),
  ]);
  return { fixtures: rows as Fixture[], total: count.total };
}

/** Returns the fixture with this P_FIXID, or null if there isn't one. */
export async function getFixture(id: number): Promise<Fixture | null> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM fixtures WHERE P_FIXID = ?", [id]);
  return (rows[0] as Fixture | undefined) ?? null;
}
