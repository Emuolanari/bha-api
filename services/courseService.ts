import type { RowDataPacket } from "mysql2";
import { pool } from "./db";

/** A row from the courses table, keyed by the source column names (P_CRSEID, P_NAME, ...). */
export type Course = Record<string, string | number | null>;

/** The row returned by "SELECT COUNT(*) AS total" */
type CountRow = RowDataPacket & { total: number };

/** Returns one page of courses, ordered by P_CRSEID, plus the total number of courses. */
export async function listCourses(limit: number, offset: number): Promise<{ courses: Course[]; total: number }> {
  // The two queries don't depend on each other, so run them at the same time
  const [[rows], [[count]]] = await Promise.all([
    pool.query<RowDataPacket[]>("SELECT * FROM courses ORDER BY P_CRSEID LIMIT ? OFFSET ?", [limit, offset]),
    pool.query<CountRow[]>("SELECT COUNT(*) AS total FROM courses"),
  ]);
  return { courses: rows as Course[], total: count.total };
}

/** Returns the course with this P_CRSEID, or null if there isn't one. */
export async function getCourse(id: number): Promise<Course | null> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM courses WHERE P_CRSEID = ?", [id]);
  return (rows[0] as Course | undefined) ?? null;
}
