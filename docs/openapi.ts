// OpenAPI 3.1 description of the API, shown by Swagger UI at /docs and served raw at /openapi.json.
// When you add or change an endpoint, update this file in the same change.
import { version } from "../package.json";

const TRUNCATED_TIMESTAMP =
  'Looks like a date-time that was cut short when the source CSV was saved (e.g. "50:47.0"). Kept as text, exactly as received.';

// ---- Columns ----
// Generated from the CREATE TABLE statements in db/schema.sql. Keep them in step with that file.
// INT -> integer, DECIMAL -> number, DATE -> "YYYY-MM-DD" string, VARCHAR(n) -> string of up to n characters.

const courseColumns = {
  P_ABBREV: { type: ["string", "null"], maxLength: 10 },
  P_ABBREV4: { type: ["string", "null"], maxLength: 10 },
  P_AREACD: { type: ["string", "null"], maxLength: 10 },
  P_ARMLETTP: { type: ["string", "null"], maxLength: 100 },
  P_BET: { type: ["string", "null"], maxLength: 10 },
  P_BITMAP: { type: ["string", "null"], maxLength: 100 },
  P_CAPWORKS: { type: ["integer", "null"] },
  P_CEEFAXNM: { type: ["string", "null"], maxLength: 100 },
  P_CNTYID: { type: ["integer", "null"] },
  P_CRSEID: { type: "integer" },
  P_CR_DATE: { type: ["string", "null"], maxLength: 10, description: TRUNCATED_TIMESTAMP },
  P_CTRYID: { type: ["string", "null"], maxLength: 10 },
  P_DEFFNO: { type: ["integer", "null"] },
  P_DEFJNO: { type: ["integer", "null"] },
  P_FFNAME: { type: ["string", "null"], maxLength: 100 },
  P_GRIDREF1: { type: ["integer", "null"] },
  P_GRIDREF2: { type: ["integer", "null"] },
  P_IFHAABRV: { type: ["string", "null"], maxLength: 10 },
  P_LM_DATE: { type: ["string", "null"], maxLength: 10, description: TRUNCATED_TIMESTAMP },
  P_LOCCD: { type: ["integer", "null"] },
  P_MEDIA: { type: ["string", "null"], maxLength: 10 },
  P_MEDPUBIN: { type: ["string", "null"], maxLength: 100 },
  P_NAME: { type: ["string", "null"], maxLength: 100 },
  P_OLDDT: { type: ["string", "null"], format: "date" },
  P_PF: { type: ["string", "null"], maxLength: 10 },
  P_PSINDTP: { type: ["string", "null"], maxLength: 10 },
  P_PSPOSNO: { type: ["integer", "null"] },
  P_RACENO: { type: ["integer", "null"] },
  P_RACETP: { type: ["string", "null"], maxLength: 10 },
  P_REGIN: { type: ["string", "null"], maxLength: 100 },
  P_REPORTTP: { type: ["integer", "null"] },
  P_RPDRFCVL: { type: ["integer", "null"] },
  P_RPDRFNVL: { type: ["integer", "null"] },
  P_RPDRJCVL: { type: ["integer", "null"] },
  P_RPDRJNVL: { type: ["integer", "null"] },
  P_RPDRMCVL: { type: ["integer", "null"] },
  P_RPDRMNVL: { type: ["integer", "null"] },
  P_SAT: { type: ["string", "null"], maxLength: 10 },
  P_SHORTNM: { type: ["string", "null"], maxLength: 100 },
  P_STALLTM: { type: ["string", "null"], maxLength: 10 },
  P_STALTMDT: { type: ["string", "null"], format: "date" },
  P_STCAPNO: { type: ["integer", "null"] },
  P_TRACKTP: { type: ["string", "null"], maxLength: 100 },
  P_TV: { type: ["string", "null"], maxLength: 10 },
  P_RD_LM_DT: { type: ["string", "null"], maxLength: 10, description: TRUNCATED_TIMESTAMP },
};

const fixtureColumns = {
  P_ABANRSCD: { type: ["integer", "null"] },
  P_ABANSTCD: { type: ["integer", "null"] },
  P_AFOFEE: { type: ["integer", "null"] },
  P_APPCC: { type: ["string", "null"], maxLength: 10 },
  P_ATTENDNO: { type: ["integer", "null"] },
  P_AUGVL: { type: ["integer", "null"] },
  P_BETINDNO: { type: ["integer", "null"] },
  P_BETTOTE: { type: ["integer", "null"] },
  P_CALIN: { type: ["string", "null"], maxLength: 10 },
  P_CCREDVL: { type: ["integer", "null"] },
  P_CFAXPGNO: { type: ["integer", "null"] },
  P_CONSSWAP: { type: ["string", "null"], maxLength: 100 },
  P_CRITTP: { type: ["string", "null"], maxLength: 10 },
  P_CRSEID: { type: ["integer", "null"] },
  P_CR_DATE: { type: ["string", "null"], maxLength: 10, description: TRUNCATED_TIMESTAMP },
  P_CTRYID: { type: ["string", "null"], maxLength: 10 },
  P_DDDATE: { type: ["string", "null"], format: "date" },
  P_DELAYIND: { type: ["string", "null"], maxLength: 100 },
  P_DELAYMIN: { type: ["integer", "null"] },
  P_DGRANTVL: { type: ["integer", "null"] },
  P_DINCVL: { type: ["integer", "null"] },
  P_DIVRCEVL: { type: ["number", "null"] },
  P_DRATEVL: { type: ["integer", "null"] },
  P_DTPAID: { type: ["string", "null"], format: "date" },
  P_DUEVL: { type: ["number", "null"] },
  P_EBFVL: { type: ["integer", "null"] },
  P_ENTPRIN: { type: ["string", "null"], maxLength: 10 },
  P_EUROIN: { type: ["string", "null"], maxLength: 10 },
  P_EVENIN: { type: ["string", "null"], maxLength: 10 },
  P_FDDT: { type: ["string", "null"], format: "date" },
  P_FIXDT: { type: ["string", "null"], format: "date" },
  P_FIXID: { type: "integer" },
  P_FIXPK: { type: ["integer", "null"] },
  P_FLOODIN: { type: ["string", "null"], maxLength: 10 },
  P_GOINGCD: { type: ["integer", "null"] },
  P_GOINGCDT: { type: ["string", "null"], maxLength: 10, description: TRUNCATED_TIMESTAMP },
  P_GOINGDT: { type: ["integer", "null"] },
  P_GOINGTM: { type: ["integer", "null"] },
  P_GROUND: { type: ["integer", "null"] },
  P_HBLBGPF: { type: ["integer", "null"] },
  P_HEADER: { type: ["string", "null"], maxLength: 100 },
  P_HEADFTP: { type: ["string", "null"], maxLength: 100 },
  P_HOSTIND: { type: ["string", "null"], maxLength: 100 },
  P_INSPECIN: { type: ["string", "null"], maxLength: 100 },
  P_INTEGVL: { type: ["integer", "null"] },
  P_INVDUEDT: { type: ["string", "null"], format: "date" },
  P_JOCKEYNO: { type: ["integer", "null"] },
  P_LEASEDYR: { type: ["integer", "null"] },
  P_LM_DATE: { type: ["string", "null"], maxLength: 10, description: TRUNCATED_TIMESTAMP },
  P_MATININD: { type: ["string", "null"], maxLength: 10 },
  P_MAXRACES: { type: ["integer", "null"] },
  P_MEETID: { type: ["integer", "null"] },
  P_MOVEIND: { type: ["string", "null"], maxLength: 10 },
  P_NEWIN: { type: ["string", "null"], maxLength: 10 },
  P_NILRET: { type: ["string", "null"], maxLength: 100 },
  P_NOHCAPS: { type: ["integer", "null"] },
  P_NORACES: { type: ["integer", "null"] },
  P_ONDT: { type: ["string", "null"], format: "date" },
  P_ONINTIN: { type: ["integer", "null"] },
  P_ORIGCRSE: { type: ["integer", "null"] },
  P_PAID: { type: ["string", "null"], maxLength: 10 },
  P_PANELTP: { type: ["string", "null"], maxLength: 100 },
  P_PBFPGNO: { type: ["integer", "null"] },
  P_PBJPGNO: { type: ["integer", "null"] },
  P_PERC: { type: ["integer", "null"] },
  P_PGRANTVL: { type: ["integer", "null"] },
  P_PRFSTAT: { type: ["string", "null"], maxLength: 10 },
  P_PUBIN: { type: ["string", "null"], maxLength: 10 },
  P_RATPUBDT: { type: ["string", "null"], format: "date" },
  P_RCINGTP: { type: ["string", "null"], maxLength: 10 },
  P_RCINGTTP: { type: ["string", "null"], maxLength: 10 },
  P_RCLASSTX: { type: ["integer", "null"] },
  P_REGIONAL: { type: ["string", "null"], maxLength: 10 },
  P_RELGRPCD: { type: ["integer", "null"] },
  P_REPAY: { type: ["integer", "null"] },
  P_RPPLANCD: { type: ["string", "null"], maxLength: 10 },
  P_SISIN: { type: ["string", "null"], maxLength: 10 },
  P_SPECVL: { type: ["integer", "null"] },
  P_SPONTP: { type: ["string", "null"], maxLength: 100 },
  P_STABLEVL: { type: ["integer", "null"] },
  P_STCAPNO: { type: ["integer", "null"] },
  P_SUNSETTM: { type: ["integer", "null"] },
  P_THRESVL: { type: ["integer", "null"] },
  P_TRNSVL: { type: ["number", "null"] },
  P_TVAUDNO: { type: ["integer", "null"] },
  P_TVTP: { type: ["string", "null"], maxLength: 100 },
  P_TWIIND: { type: ["string", "null"], maxLength: 10 },
  P_WEATHCD: { type: ["integer", "null"] },
  P_WEIPUBDT: { type: ["string", "null"], format: "date" },
  P_YEAR: { type: ["integer", "null"] },
  P_RD_LM_DT: { type: ["string", "null"], maxLength: 10, description: TRUNCATED_TIMESTAMP },
};

// ---- Reusable pieces ----

const errorBody = (example: string) => ({
  "application/json": { schema: { $ref: "#/components/schemas/Error" }, example: { error: example } },
});

const listOf = (itemRef: string) => ({
  type: "object",
  required: ["data", "total", "limit", "offset"],
  properties: {
    data: { type: "array", items: { $ref: itemRef } },
    total: { type: "integer", description: "Number of rows in the whole table, not just this page" },
    limit: { type: "integer", description: "The page size that was used" },
    offset: { type: "integer", description: "How many rows were skipped" },
  },
});

const one = (itemRef: string) => ({
  type: "object",
  required: ["data"],
  properties: { data: { $ref: itemRef } },
});

// Responses every authenticated endpoint can give
const authResponses = {
  401: { $ref: "#/components/responses/Unauthorized" },
  429: { $ref: "#/components/responses/TooManyRequests" },
  500: { $ref: "#/components/responses/ServerError" },
};

/** GET /<things> and GET /<things>/{id} for a table, e.g. courses with id column P_CRSEID */
function tablePaths(opts: { tag: string; plural: string; singular: string; idColumn: string; schema: string; exampleId: number }) {
  const ref = `#/components/schemas/${opts.schema}`;
  return {
    [`/${opts.plural}`]: {
      get: {
        tags: [opts.tag],
        operationId: `list${opts.tag}`,
        summary: `List ${opts.plural}`,
        description: `Returns one page of ${opts.plural}, ordered by ${opts.idColumn}.`,
        parameters: [{ $ref: "#/components/parameters/limit" }, { $ref: "#/components/parameters/offset" }],
        responses: {
          200: {
            description: `A page of ${opts.plural}`,
            content: { "application/json": { schema: listOf(ref) } },
          },
          400: { $ref: "#/components/responses/BadRequest" },
          ...authResponses,
        },
      },
    },
    [`/${opts.plural}/{id}`]: {
      get: {
        tags: [opts.tag],
        operationId: `get${opts.schema}`,
        summary: `Get one ${opts.singular}`,
        description: `Returns the ${opts.singular} whose ${opts.idColumn} is {id}.`,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            description: `The ${opts.singular}'s ${opts.idColumn}`,
            schema: { type: "integer", minimum: 0 },
            example: opts.exampleId,
          },
        ],
        responses: {
          200: { description: `The ${opts.singular}`, content: { "application/json": { schema: one(ref) } } },
          400: {
            description: "The id isn't a whole number",
            content: errorBody("id must be a whole number"),
          },
          404: {
            description: `No ${opts.singular} has that id`,
            content: errorBody(`${opts.singular[0].toUpperCase()}${opts.singular.slice(1)} not found`),
          },
          ...authResponses,
        },
      },
    },
  };
}

// ---- The document ----

export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "bha-api",
    version,
    description:
      "API for BHA (British Horseracing Authority) course and fixture data.\n\n" +
      "Every endpoint except `/health` needs HTTP Basic auth with an organisation's username and password. " +
      'Click **Authorize** to enter them, then use **Try it out** on any endpoint.\n\n' +
      "Field names match the source system's columns (`P_CRSEID`, `P_FIXDT`, ...). Blank values are `null`.",
  },
  servers: [{ url: "/" }],
  // Applies to every operation unless the operation sets its own `security`
  security: [{ basicAuth: [] }],
  tags: [
    { name: "System", description: "Health and identity" },
    { name: "Courses", description: "Racecourses" },
    { name: "Fixtures", description: "Race fixtures (meetings on a date at a course)" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        operationId: "getHealth",
        summary: "Health check",
        description: "Public. Used by Docker and hosting platforms to check the API is up.",
        security: [],
        responses: {
          200: {
            description: "The API is running",
            content: {
              "application/json": {
                schema: { type: "object", required: ["status"], properties: { status: { type: "string", const: "ok" } } },
              },
            },
          },
          429: { $ref: "#/components/responses/TooManyRequests" },
        },
      },
    },
    "/me": {
      get: {
        tags: ["System"],
        operationId: "getMe",
        summary: "The organisation you are logged in as",
        responses: {
          200: {
            description: "The authenticated organisation",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["organisation"],
                  properties: { organisation: { $ref: "#/components/schemas/Organisation" } },
                },
              },
            },
          },
          ...authResponses,
        },
      },
    },
    ...tablePaths({ tag: "Courses", plural: "courses", singular: "course", idColumn: "P_CRSEID", schema: "Course", exampleId: 9883 }),
    ...tablePaths({ tag: "Fixtures", plural: "fixtures", singular: "fixture", idColumn: "P_FIXID", schema: "Fixture", exampleId: 144775 }),
  },
  components: {
    securitySchemes: {
      basicAuth: {
        type: "http",
        scheme: "basic",
        description: "Your organisation's username and password",
      },
    },
    parameters: {
      limit: {
        name: "limit",
        in: "query",
        description: "How many rows to return",
        schema: { type: "integer", minimum: 1, maximum: 100, default: 50 },
      },
      offset: {
        name: "offset",
        in: "query",
        description: "How many rows to skip (for the next page, add limit to offset)",
        schema: { type: "integer", minimum: 0, default: 0 },
      },
    },
    responses: {
      BadRequest: {
        description: "A query parameter is invalid",
        content: errorBody("limit must be between 1 and 100"),
      },
      Unauthorized: {
        description: "Missing or wrong credentials, or the organisation is inactive",
        headers: {
          "WWW-Authenticate": { description: "Tells the client to use Basic auth", schema: { type: "string" } },
        },
        content: errorBody("Unauthorized"),
      },
      TooManyRequests: {
        description:
          "Rate limit reached: 100 requests per 15 minutes per IP, and 10 failed logins per 15 minutes. " +
          "The RateLimit and RateLimit-Policy headers show the limits.",
      },
      ServerError: {
        description: "Something went wrong on the server. In production the message is always this generic one.",
        content: errorBody("Internal Server Error"),
      },
    },
    schemas: {
      Error: {
        type: "object",
        required: ["error"],
        properties: { error: { type: "string" } },
      },
      Organisation: {
        type: "object",
        required: ["id", "name", "username"],
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          username: { type: "string" },
        },
      },
      Course: {
        type: "object",
        description: "A row of the courses table. Every column is always present.",
        required: Object.keys(courseColumns),
        properties: courseColumns,
      },
      Fixture: {
        type: "object",
        description: "A row of the fixtures table. Every column is always present. P_CRSEID is the course's id.",
        required: Object.keys(fixtureColumns),
        properties: fixtureColumns,
      },
    },
  },
};
