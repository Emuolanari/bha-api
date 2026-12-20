import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Replace the real MySQL pool with a fake one, so these tests don't need a database.
// vi.mock is hoisted above the imports, so organisationService gets this fake pool.
vi.mock("./db", () => ({
  pool: { query: vi.fn() },
}));

import { pool } from "./db";
import { createOrganisation, verifyCredentials } from "./organisationService";

const mockQuery = vi.mocked(pool.query);

// A low cost factor (4) keeps hashing fast in tests; the real code uses 10
const PASSWORD = "correct-horse";
const PASSWORD_HASH = bcrypt.hashSync(PASSWORD, 4);

/** Makes the fake pool return these rows for the next query */
function returnRows(rows: object[]) {
  mockQuery.mockResolvedValueOnce([rows, []] as never);
}

const activeOrg = {
  id: 1,
  name: "Test Racing Ltd",
  username: "testorg",
  password_hash: PASSWORD_HASH,
  is_active: 1,
};

beforeEach(() => {
  mockQuery.mockReset();
});

describe("verifyCredentials", () => {
  it("returns the organisation when the password is correct", async () => {
    returnRows([activeOrg]);

    const result = await verifyCredentials("testorg", PASSWORD);

    expect(result).toEqual({ id: 1, name: "Test Racing Ltd", username: "testorg" });
  });

  it("does not return the password hash", async () => {
    returnRows([activeOrg]);

    const result = await verifyCredentials("testorg", PASSWORD);

    expect(result).not.toHaveProperty("password_hash");
  });

  it("returns null when the password is wrong", async () => {
    returnRows([activeOrg]);

    expect(await verifyCredentials("testorg", "wrong-password")).toBeNull();
  });

  it("returns null when the username does not exist", async () => {
    returnRows([]);

    expect(await verifyCredentials("nobody", PASSWORD)).toBeNull();
  });

  it("returns null when the organisation is inactive, even with the right password", async () => {
    returnRows([{ ...activeOrg, is_active: 0 }]);

    expect(await verifyCredentials("testorg", PASSWORD)).toBeNull();
  });

  it("passes the username as a placeholder value, not inside the SQL", async () => {
    returnRows([]);

    await verifyCredentials("testorg' OR 1=1 --", PASSWORD);

    const [sql, params] = mockQuery.mock.calls[0];
    expect(sql).toContain("WHERE username = ?");
    expect(sql).not.toContain("testorg");
    expect(params).toEqual(["testorg' OR 1=1 --"]);
  });
});

describe("createOrganisation", () => {
  it("stores a bcrypt hash of the password and returns the new id", async () => {
    mockQuery.mockResolvedValueOnce([{ insertId: 42 }, []] as never);

    const id = await createOrganisation("New Org", "neworg", "s3cret");

    expect(id).toBe(42);
    const [, params] = mockQuery.mock.calls[0] as unknown as [string, string[]];
    const [name, username, storedHash] = params;
    expect(name).toBe("New Org");
    expect(username).toBe("neworg");
    expect(storedHash).not.toBe("s3cret"); // never store the plain password
    expect(await bcrypt.compare("s3cret", storedHash)).toBe(true);
  });
});
