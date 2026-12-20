import type { NextFunction, Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Replace the real credential check, so these tests only exercise the header parsing
// and what the middleware does with the result.
vi.mock("../services/organisationService", () => ({
  verifyCredentials: vi.fn(),
}));

import { verifyCredentials } from "../services/organisationService";
import { basicAuth } from "./basicAuth";

const mockVerify = vi.mocked(verifyCredentials);

const org = { id: 1, name: "Test Racing Ltd", username: "testorg" };

/** Builds an "Authorization: Basic ..." header value from a username and password */
function basicHeader(credentials: string) {
  return "Basic " + Buffer.from(credentials).toString("base64");
}

/** Runs the middleware with a fake request/response and reports what happened */
async function runBasicAuth(authorization?: string) {
  const req = { headers: { authorization } } as Request;
  const res = {
    set: vi.fn().mockReturnThis(),
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  const next = vi.fn() as NextFunction;

  await basicAuth(req, res as unknown as Response, next);

  return { req, res, next };
}

/** Checks the middleware answered 401 and did not let the request through */
function expectUnauthorized({ res, next }: Awaited<ReturnType<typeof runBasicAuth>>) {
  expect(res.status).toHaveBeenCalledWith(401);
  expect(res.json).toHaveBeenCalledWith({ error: "Unauthorized" });
  expect(res.set).toHaveBeenCalledWith("WWW-Authenticate", expect.stringContaining("Basic"));
  expect(next).not.toHaveBeenCalled();
}

beforeEach(() => {
  mockVerify.mockReset();
});

describe("basicAuth", () => {
  it("lets the request through and sets req.organisation for valid credentials", async () => {
    mockVerify.mockResolvedValueOnce(org);

    const result = await runBasicAuth(basicHeader("testorg:correct-horse"));

    expect(mockVerify).toHaveBeenCalledWith("testorg", "correct-horse");
    expect(result.next).toHaveBeenCalledOnce();
    expect(result.req.organisation).toEqual(org);
    expect(result.res.status).not.toHaveBeenCalled();
  });

  it("responds 401 when there is no Authorization header", async () => {
    expectUnauthorized(await runBasicAuth(undefined));
    expect(mockVerify).not.toHaveBeenCalled();
  });

  it("responds 401 for a non-Basic scheme", async () => {
    expectUnauthorized(await runBasicAuth("Bearer some-token"));
    expect(mockVerify).not.toHaveBeenCalled();
  });

  it("responds 401 when the decoded value has no colon", async () => {
    expectUnauthorized(await runBasicAuth(basicHeader("no-colon-here")));
    expect(mockVerify).not.toHaveBeenCalled();
  });

  it("responds 401 when the credentials are wrong", async () => {
    mockVerify.mockResolvedValueOnce(null);

    expectUnauthorized(await runBasicAuth(basicHeader("testorg:wrong")));
  });

  it("splits on the first colon only, so passwords can contain colons", async () => {
    mockVerify.mockResolvedValueOnce(org);

    await runBasicAuth(basicHeader("testorg:pa:ss:word"));

    expect(mockVerify).toHaveBeenCalledWith("testorg", "pa:ss:word");
  });

  it("accepts the scheme name in any case", async () => {
    mockVerify.mockResolvedValueOnce(org);
    const header = basicHeader("testorg:correct-horse").replace("Basic", "bAsIc");

    const { next } = await runBasicAuth(header);

    expect(next).toHaveBeenCalledOnce();
  });
});
