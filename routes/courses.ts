import { Router } from "express";
import { getCourse, listCourses } from "../services/courseService";
import { parseId, parsePagination } from "./params";

// Mounted at /courses in index.ts, so "/" here is GET /courses and "/:id" is GET /courses/:id
export const coursesRouter = Router();

coursesRouter.get("/", async (req, res) => {
  const { limit, offset } = parsePagination(req.query);
  const { courses, total } = await listCourses(limit, offset);
  res.json({ data: courses, total, limit, offset });
});

coursesRouter.get("/:id", async (req, res) => {
  const course = await getCourse(parseId(req.params.id));
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json({ data: course });
});
