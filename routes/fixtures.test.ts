import express, { type NextFunction, type Request, type Response } from "express";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Replace the service with fakes, so these tests check only the HTTP layer and need no database.
// The ?limit=/?offset= rules are shared with /courses and tested in courses.test.ts.
vi.mock("../services/fixtureService", () => ({
  listFixtures: vi.fn(),
  getFixture: vi.fn(),
}));

import { getFixture, listFixtures } from "../services/fixtureService";
import { fixturesRouter } from "./fixtures";

const mockList = vi.mocked(listFixtures);
const mockGet = vi.mocked(getFixture);

const fixture = { P_FIXID: 144775, P_CRSEID: 1396, P_FIXDT: "2026-12-02", P_DUEVL: 57912.86, P_HEADER: null };

let server: Server;
let baseUrl: string;

// Start a small app with just this router and an error handler like the one in index.ts,
// on port 0 so the operating system picks a free port.
beforeAll(async () => {
  const app = express();
  app.use("/fixtures", fixturesRouter);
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

describe("GET /fixtures", () => {
  it("returns the first page with default limit 50 and offset 0", async () => {
    mockList.mockResolvedValueOnce({ fixtures: [fixture], total: 100 });

    const { status, body } = await get("/fixtures");

    expect(status).toBe(200);
    expect(body).toEqual({ data: [fixture], total: 100, limit: 50, offset: 0 });
    expect(mockList).toHaveBeenCalledWith(50, 0);
  });

  it("passes ?limit= and ?offset= to the service", async () => {
    mockList.mockResolvedValueOnce({ fixtures: [], total: 100 });

    await get("/fixtures?limit=3&offset=6");

    expect(mockList).toHaveBeenCalledWith(3, 6);
  });

  it("responds 400 for an invalid limit", async () => {
    const { status } = await get("/fixtures?limit=500");

    expect(status).toBe(400);
    expect(mockList).not.toHaveBeenCalled();
  });
});

describe("GET /fixtures/:id", () => {
  it("returns the fixture", async () => {
    mockGet.mockResolvedValueOnce(fixture);

    const { status, body } = await get("/fixtures/144775");

    expect(status).toBe(200);
    expect(body).toEqual({ data: fixture });
    expect(mockGet).toHaveBeenCalledWith(144775);
  });

  it("responds 404 when there is no fixture with that id", async () => {
    mockGet.mockResolvedValueOnce(null);

    const { status, body } = await get("/fixtures/1");

    expect(status).toBe(404);
    expect(body).toEqual({ error: "Fixture not found" });
  });

  it("responds 400 for a non-numeric id", async () => {
    const { status, body } = await get("/fixtures/abc");

    expect(status).toBe(400);
    expect(body).toEqual({ error: "id must be a whole number" });
    expect(mockGet).not.toHaveBeenCalled();
  });
});
