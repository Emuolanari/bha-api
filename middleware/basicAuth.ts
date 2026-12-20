import type { NextFunction, Request, Response } from "express";
import { verifyCredentials, type Organisation } from "../services/organisationService";

// Tell TypeScript that requests can carry the authenticated organisation
declare global {
  namespace Express {
    interface Request {
      organisation?: Organisation;
    }
  }
}

function unauthorized(res: Response) {
  // This header tells clients (and browsers) that Basic auth is expected
  res.set("WWW-Authenticate", 'Basic realm="bha-api", charset="UTF-8"');
  res.status(401).json({ error: "Unauthorized" });
}

/**
 * Checks the "Authorization: Basic <base64(username:password)>" header.
 * On success, sets req.organisation and continues; otherwise responds 401.
 */
export async function basicAuth(req: Request, res: Response, next: NextFunction) {
  // "Basic" is matched case-insensitively (the HTTP spec allows "basic", "BASIC", etc.)
  const match = /^Basic\s+(.+)$/i.exec(req.headers.authorization ?? "");
  if (!match) return unauthorized(res);

  const decoded = Buffer.from(match[1], "base64").toString("utf8");
  const separator = decoded.indexOf(":"); // split on the first colon only; passwords may contain ":"
  if (separator === -1) return unauthorized(res);

  const username = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);

  const organisation = await verifyCredentials(username, password);
  if (!organisation) return unauthorized(res);

  req.organisation = organisation;
  next();
}
