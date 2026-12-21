import express, { type NextFunction, type Request, type Response } from "express";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Replace the service with fakes, so these tests check only the HTTP layer
// (URL parsing, status codes, response shape) and need no database.
vi.mock("../services/courseService", () => ({
  listCourses: vi.fn(),
  getCourse: vi.fn(),
}));

import { getCourse, listCourses } from "../services/courseService";
import { coursesRouter } from "./courses";

const mockList = vi.mocked(listCourses);
const mockGet = vi.mocked(getCourse);

const course = { P_CRSEID: 9883, P_NAME: "COURSE 002", P_ABBREV: "DWS", P_OLDDT: null };

let server: Server;
let baseUrl: string;

// Start a small app with just this router and an error handler like the one in index.ts,
// on port 0 so the operating system picks a free port.
beforeAll(async () => {
  const app = express();
  app.use("/courses", coursesRouter);
  app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    res.status(err.status ?? 500).json({ error: err.message });
  });
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
});

beforeEach(() => {
  mockList.mockReset();
  mockGet.mockReset();
});

/** Sends a GET request and returns the status code and parsed JSON body */
async function get(path: string) {
  const res = await fetch(baseUrl + path);
  return { status: res.status, body: await res.json() };
}

describe("GET /courses", () => {
  it("returns the first page with default limit 50 and offset 0", async () => {
    mockList.mockResolvedValueOnce({ courses: [course], total: 100 });

    const { status, body } = await get("/courses");

    expect(status).toBe(200);
    expect(body).toEqual({ data: [course], total: 100, limit: 50, offset: 0 });
    expect(mockList).toHaveBeenCalledWith(50, 0);
  });

  it("passes ?limit= and ?offset= to the service", async () => {
    mockList.mockResolvedValueOnce({ courses: [], total: 100 });

    const { status, body } = await get("/courses?limit=10&offset=20");

    expect(status).toBe(200);
    expect(body).toMatchObject({ limit: 10, offset: 20 });
    expect(mockList).toHaveBeenCalledWith(10, 20);
  });

  it.each([1, 100])("accepts limit=%i, the edge of the allowed range", async (limit) => {
    mockList.mockResolvedValueOnce({ courses: [], total: 100 });

    const { status } = await get(`/courses?limit=${limit}`);

    expect(status).toBe(200);
    expect(mockList).toHaveBeenCalledWith(limit, 0);
  });

  it.each([
    ["limit=", "limit must be a whole number"], // present but empty: an error, not the default
    ["limit=0", "limit must be between 1 and 100"],
    ["limit=101", "limit must be between 1 and 100"],
    ["limit=abc", "limit must be a whole number"],
    ["limit=1.5", "limit must be a whole number"],
    ["offset=-1", "offset must be a whole number"],
    ["limit=10&limit=20", "limit must be a whole number"], // repeated params arrive as an array
  ])("responds 400 for ?%s", async (query, message) => {
    const { status, body } = await get(`/courses?${query}`);

    expect(status).toBe(400);
    expect(body).toEqual({ error: message });
    expect(mockList).not.toHaveBeenCalled();
  });

  it("responds 500 when the service throws", async () => {
    mockList.mockRejectedValueOnce(new Error("database is down"));

    const { status } = await get("/courses");

    expect(status).toBe(500);
  });
});

describe("GET /courses/:id", () => {
  it("returns the course", async () => {
    mockGet.mockResolvedValueOnce(course);

    const { status, body } = await get("/courses/9883");

    expect(status).toBe(200);
    expect(body).toEqual({ data: course });
    expect(mockGet).toHaveBeenCalledWith(9883); // a number, not the string "9883"
  });

  it("responds 404 when there is no course with that id", async () => {
    mockGet.mockResolvedValueOnce(null);

    const { status, body } = await get("/courses/1");

    expect(status).toBe(404);
    expect(body).toEqual({ error: "Course not found" });
  });

  it("reads an id with leading zeros as a plain number", async () => {
    mockGet.mockResolvedValueOnce(course);

    await get("/courses/007");

    expect(mockGet).toHaveBeenCalledWith(7);
  });

  it("responds 404 for an id larger than any MySQL INT", async () => {
    // Still a safe JS integer, so it passes validation. No row can have it, so it's a 404, not an error.
    mockGet.mockResolvedValueOnce(null);

    const { status } = await get("/courses/99999999999");

    expect(status).toBe(404);
    expect(mockGet).toHaveBeenCalledWith(99999999999);
  });

  it.each(["abc", "-5", "1.5"])("responds 400 for id %s", async (id) => {
    const { status, body } = await get(`/courses/${id}`);

    expect(status).toBe(400);
    expect(body).toEqual({ error: "id must be a whole number" });
    expect(mockGet).not.toHaveBeenCalled();
  });
});
