# bha-api

An API for interacting with BHA (British Horseracing Authority) horse racing data, built with TypeScript, Express and MySQL.

## Requirements

- Node.js 24+
- Docker (for MySQL and for running the API in a container)

## Getting started

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root:

   ```sh
   NODE_ENV=development
   HOST=0.0.0.0
   PORT=3000
   CORS_ORIGINS=http://localhost:3000

   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=bha
   DB_USER=bha
   DB_PASSWORD=change_me
   DB_ROOT_PASSWORD=change_me_too
   DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true
   ```

3. Start MySQL in Docker:

   ```sh
   docker compose up -d db
   ```

   Optionally load fake test data (e.g. a test org with username `test` and password `test-pass`, plus sample courses and fixtures):

   ```sh
   npm run db:seed
   ```

   If your database volume was created before a table was added to `db/schema.sql`, the seed fails with `Table ... doesn't exist`. Apply the schema first (safe to re-run, it only creates missing tables):

   ```sh
   docker compose exec -T db sh -c 'mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' < db/schema.sql
   ```

4. Start the API in development mode (restarts when you change a file):

   ```sh
   npm run dev
   ```

5. Check it's running: http://localhost:3000/health should return `{"status":"ok"}`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run the API with nodemon, restarting on changes |
| `npm start` | Run the API once |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run typecheck` | Check types without building |
| `npm test` | Run tests with Vitest |
| `npm run test:watch` | Run tests in watch mode |

## Running everything in Docker

```sh
docker compose up --build
```

This builds the API image from the `Dockerfile` and starts it together with MySQL. Inside Docker, the API connects to the database at host `db` (the service name) instead of `localhost`.

## Environment variables

| Variable | Description |
| --- | --- |
| `NODE_ENV` | `development` or `production` |
| `HOST` | Address to listen on (`0.0.0.0` to accept outside connections) |
| `PORT` | Port the API listens on |
| `CORS_ORIGINS` | Comma-separated list of origins allowed to call the API from a browser |
| `DB_HOST`, `DB_PORT` | MySQL host and port |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | MySQL database and credentials |
| `DB_ROOT_PASSWORD` | MySQL root password (used by the Docker container) |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | `true` lets the API fetch MySQL's RSA public key to log in without TLS. MySQL needs this after a restart, so set it for the local Docker database. Leave it unset for a hosted database, and connect over TLS instead |

When hosting, set these in your hosting platform's environment settings instead of using a `.env` file.

## Authentication

Every endpoint except `/health` requires HTTP Basic auth with an organisation's username and password:

```sh
curl -u <username>:<password> http://localhost:3000/me
```

Create an organisation (the password is stored as a bcrypt hash):

```sh
npm run org:create -- "Acme Racing Ltd" acme 'a-strong-password'
# or, inside the running container:
docker compose exec api node dist/scripts/createOrg.js "Acme Racing Ltd" acme 'a-strong-password'
```

To revoke access, set `is_active = FALSE` on the organisation's row in the `organisations` table.

The tables in `db/schema.sql` (`organisations`, `courses`, `fixtures`) are created the first time the MySQL container starts with an empty volume. If the database volume already exists, apply that file manually (see step 3 of Getting started) or reset the volume with `docker compose down -v` (this deletes all data).

Basic auth sends credentials with every request, so the hosted API must only be reachable over HTTPS.

## Endpoints

Full, interactive docs are at http://localhost:3000/docs. Click **Authorize**, enter an organisation's username and password, then use **Try it out** on any endpoint. The spec lives in `docs/openapi.ts`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | No | Health check |
| GET | `/docs` | No | Interactive API docs (Swagger UI) |
| GET | `/openapi.json` | No | The OpenAPI 3.1 spec behind `/docs`, e.g. to import into Postman |
| GET | `/me` | Yes | Returns the authenticated organisation |
| GET | `/courses` | Yes | Lists courses, ordered by `P_CRSEID`. Paged with `?limit=` (1–100, default 50) and `?offset=` (default 0) |
| GET | `/courses/:id` | Yes | Returns the course with this `P_CRSEID`, or 404 |
| GET | `/fixtures` | Yes | Lists fixtures, ordered by `P_FIXID`. Paged like `/courses` |
| GET | `/fixtures/:id` | Yes | Returns the fixture with this `P_FIXID`, or 404 |

Lists return `{ "data": [...], "total": 100, "limit": 50, "offset": 0 }`. Single items return `{ "data": {...} }`. Fields use the source column names (`P_CRSEID`, `P_FIXDT`, ...), dates are `YYYY-MM-DD` strings, and blank values are `null`.
