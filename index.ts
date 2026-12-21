import "dotenv/config"; // load variables from .env into process.env (must come first)
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import { rateLimit } from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./docs/openapi";
import { basicAuth } from "./middleware/basicAuth";
import { coursesRouter } from "./routes/courses";
import { fixturesRouter } from "./routes/fixtures";

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const isProduction = process.env.NODE_ENV === "production";

// ---- Middleware (runs in this order for every request) ----

// Security headers (e.g. X-Content-Type-Options, Strict-Transport-Security)
app.use(helmet());

// Allow only the origins listed in CORS_ORIGINS (comma-separated) to call the API from a browser
app.use(
  cors({
    origin: (process.env.CORS_ORIGINS ?? "").split(",").map((origin) => origin.trim()),
  }),
);

// Gzip responses to make them smaller
app.use(compression());

// Log each request: short coloured output in development, standard Apache format in production
app.use(morgan(isProduction ? "combined" : "dev"));

// Limit each IP to 100 requests per 15 minutes
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
);

// Parse JSON and form request bodies into req.body
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Routes ----

// Public: health checks from Docker or your host don't have credentials
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// Public: API docs. Swagger UI at /docs, and the raw OpenAPI spec (e.g. to import into Postman).
// Trying requests from the docs still needs an org's username/password ("Authorize" button).
app.get("/openapi.json", (_req: Request, res: Response) => {
  res.json(openApiSpec);
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Stricter limit on failed logins to slow down password guessing.
// Only failed logins (401) count, so a logged-in org hitting e.g. a 404 isn't penalised
const authFailureLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode !== 401,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

// Everything registered below this line requires a valid organisation username/password
app.use(authFailureLimiter, basicAuth);

app.get("/me", (req: Request, res: Response) => {
  res.json({ organisation: req.organisation });
});

app.use("/courses", coursesRouter);
app.use("/fixtures", fixturesRouter);

// ---- Fallbacks (must come after all routes) ----

// Any request that didn't match a route above
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Not Found", path: req.originalUrl });
});

// Errors thrown in routes or middleware end up here (Express knows it's an error handler because it has 4 arguments)
app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    // Hide internal error details from clients in production
    error: isProduction && status >= 500 ? "Internal Server Error" : err.message,
  });
});

// ---- Start the server ----

app.listen(PORT, HOST, () => {
  console.log(`bha-api listening on http://${HOST}:${PORT}`);
});
