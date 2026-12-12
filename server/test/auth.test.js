import assert from "node:assert/strict";
import test from "node:test";
import {
  createAuthToken,
  publicUser,
  registrationFields,
  validatePassword,
  verifyAuthToken,
} from "../src/auth/authUtils.js";
import { requireAdmin, requireAuth } from "../src/middleware/auth.js";

const testSecret = "a-long-test-secret-that-is-at-least-32-characters";

test("public registration fields ignore submitted roles", () => {
  const fields = registrationFields({
    displayName: "  Sam Doe ",
    email: " SAM@EXAMPLE.COM ",
    password: "strong-password",
    role: "admin",
  });

  assert.deepEqual(fields, {
    displayName: "Sam Doe",
    email: "sam@example.com",
    password: "strong-password",
  });
  assert.equal("role" in fields, false);
});

test("registration validates passwords within bcrypt's supported byte length", () => {
  const base = { displayName: "Sam", email: "sam@example.com" };
  assert.throws(() => registrationFields({ ...base, password: "short" }), /8 and 72 bytes/);
  assert.throws(() => registrationFields({ ...base, password: "é".repeat(37) }), /8 and 72 bytes/);
  assert.throws(() => validatePassword("a".repeat(73)), /8 and 72 bytes/);
  assert.equal(validatePassword("valid-password"), "valid-password");
});

test("JWT tokens verify and public users do not expose stored fields", () => {
  const user = {
    _id: "user-id",
    displayName: "Sam Doe",
    email: "sam@example.com",
    role: "user",
    passwordHash: "must-not-leak",
  };
  const token = createAuthToken(user, testSecret);
  assert.equal(verifyAuthToken(token, testSecret).sub, "user-id");
  assert.throws(() => verifyAuthToken(token, `${testSecret}-wrong`), /signature/);
  assert.deepEqual(publicUser(user), {
    id: "user-id",
    displayName: "Sam Doe",
    email: "sam@example.com",
    role: "user",
  });
  assert.equal(JSON.stringify(publicUser(user)).includes("must-not-leak"), false);
});

test("auth middleware rejects missing cookies and role guard restricts service creation", async () => {
  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await requireAuth({ cookies: {} }, response, () => assert.fail("next should not be called"));
  assert.equal(response.statusCode, 401);

  requireAdmin({ user: { role: "user" } }, response, () => assert.fail("next should not be called"));
  assert.equal(response.statusCode, 403);

  let allowed = false;
  requireAdmin({ user: { role: "admin" } }, response, () => { allowed = true; });
  assert.equal(allowed, true);
});
