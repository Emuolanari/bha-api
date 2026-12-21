# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

`bha-api` is an early-stage TypeScript project: an "API for interacting with BHA data" (British Horseracing Authority; package keywords: horse racing, results, horses). Dependencies are installed (express 5, cors, helmet, morgan, compression, express-rate-limit, dotenv), `index.ts` holds the whole Express app in one file: dotenv, then middleware (helmet → cors → compression → morgan → rate limit → body parsers), then routes, then the 404 handler and the error handler, then `listen`. New routes go before the 404 handler. `/docs` (Swagger UI) and `/openapi.json` serve the OpenAPI spec in `docs/openapi.ts`: when you add or change an endpoint, update that file in the same change (its course/fixture column schemas mirror `db/schema.sql`). `routes/` is the HTTP layer and `services/` holds the business and data logic, which knows nothing about Express.

Auth: `/health` is registered before `app.use(basicAuth)` and is public. Everything after that line requires HTTP Basic auth.
- `middleware/basicAuth.ts` parses the header, calls `verifyCredentials`, and sets `req.organisation` (typed via a global `Express.Request` augmentation).
- `services/organisationService.ts` checks bcrypt hashes (using `bcryptjs`) against the `organisations` table, compares against a dummy hash for unknown usernames so response times don't reveal which usernames exist, and rejects orgs with `is_active = false`.
- `services/db.ts` exports a shared `mysql2/promise` pool. Always use `?` placeholders in queries.
- `db/schema.sql` is mounted into MySQL's `docker-entrypoint-initdb.d`, so it only runs when the volume is empty.
- `db/seed.sql` holds fake dev data, loaded with `npm run db:seed` (needs the `db` container running). It uses `ON DUPLICATE KEY UPDATE`, so it can be re-run safely. Put new tables in `schema.sql` and their fake data in `seed.sql`.
- Orgs are created with `npm run org:create -- "<name>" <username> <password>` (`scripts/createOrg.ts`).

The user wants to build this step by step and understand each piece. Make only the changes they ask for, and don't scaffold extra files, modules or config.

## Commands

- `npm run dev`: run `index.ts` with tsx in watch mode
- `npm start`: run `index.ts` once with tsx (no build step)
- `npm run typecheck`: `tsc --noEmit`
- `npm run build`: compile to `dist/`
- `npm test`: run all tests once with Vitest (passes when there are no tests)
- `npm run test:watch`: run Vitest in watch mode
- Single test file: `npx vitest run path/to/file.test.ts`
- Single test by name: `npx vitest run -t "test name"`

- `docker compose up -d db`: start only MySQL (for local dev with `npm run dev`)
- `docker compose up --build`: build and run the API and MySQL together

## Environment and Docker

`.env` (gitignored) holds `NODE_ENV`, `HOST`, `PORT`, `CORS_ORIGINS` and the `DB_*` variables, and is meant for local development. On a host, the same variables are set in the platform's environment settings. Code isn't loading `.env` yet; dotenv is installed for that. No MySQL client library is installed yet.

- `docker-compose.yml` fills its `${VARS}` from `.env`. The `db` service runs `mysql:8.4` with a named volume `db_data`. The `api` service overrides `DB_HOST=db` (the service name) because `localhost` inside a container is the container itself.
- `Dockerfile` is multi-stage: it compiles with `tsc` into `dist/`, then runs `node dist/index.js` with production deps only. So the container uses compiled output, while local dev uses tsx.
- `npm run dev` uses nodemon (watching `.ts` files) with `tsx` as the executor.

## Tooling notes

- TypeScript is **v7** (the native Go-based compiler). Some legacy `tsconfig` options were removed in this version, so check that an option is supported before adding it.
- `tsconfig.json` uses `module`/`moduleResolution: nodenext` with `strict` on. `package.json` has `"type": "commonjs"`, so `.ts` files compile as CommonJS.
- `main` points at `index.ts`, so code runs through tsx rather than from built output.
- No linter or formatter is configured.
- The directory is not a git repository.
