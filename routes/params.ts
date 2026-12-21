// Helpers for reading numbers from the URL. Each one throws an error with status 400 on bad
// input; the error handler in index.ts turns that into a 400 JSON response.

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

/** Parses a whole number (digits only, e.g. "25"). Returns undefined if the value is missing. */
function parseWholeNumber(value: unknown, name: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw badRequest(`${name} must be a whole number`);
  }
  return Number(value);
}

/** Reads ?limit= (1-100, default 50) and ?offset= (default 0) for paged lists. */
export function parsePagination(query: Record<string, unknown>): { limit: number; offset: number } {
  const limit = parseWholeNumber(query.limit, "limit") ?? DEFAULT_LIMIT;
  const offset = parseWholeNumber(query.offset, "offset") ?? 0;
  if (limit < 1 || limit > MAX_LIMIT) throw badRequest(`limit must be between 1 and ${MAX_LIMIT}`);
  return { limit, offset };
}

/** Reads an :id route parameter. */
export function parseId(value: string): number {
  const id = parseWholeNumber(value, "id");
  if (id === undefined) throw badRequest("id is required");
  return id;
}
