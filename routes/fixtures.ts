import { Router } from "express";
import { getFixture, listFixtures } from "../services/fixtureService";
import { parseId, parsePagination } from "./params";

// Mounted at /fixtures in index.ts, so "/" here is GET /fixtures and "/:id" is GET /fixtures/:id
export const fixturesRouter = Router();

fixturesRouter.get("/", async (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  const { fixtures, total } = await listFixtures(limit, offset);
  res.json({ data: fixtures, total, limit, offset });
});

fixturesRouter.get("/:id", async (req, res) => {
  const fixture = await getFixture(parseId(req.params.id));
  if (!fixture) {
    res.status(404).json({ error: "Fixture not found" });
    return;
  }
  res.json({ data: fixture });
});
