import assert from "node:assert/strict";
import test from "node:test";
import app from "../src/app.js";

test("all tracker data endpoints require an authenticated cookie", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  for (const [path, method] of [
    ["/api/services", "GET"],
    ["/api/services", "POST"],
    ["/api/deployments", "GET"],
    ["/api/deployments", "POST"],
    ["/api/incidents", "GET"],
    ["/api/incidents", "POST"],
    ["/api/incidents/not-an-id/suspects", "GET"],
    ["/api/incidents/not-an-id/resolve", "PATCH"],
    ["/api/auth/me", "GET"],
  ]) {
    const response = await fetch(new URL(path, baseUrl), { method });
    assert.equal(response.status, 401, `${method} ${path} should require authentication`);
  }
});

test("login and registration endpoints rate limit repeated attempts", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await new Promise((resolve) => server.once("listening", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const postBody = (path, body = {}) => fetch(new URL(path, baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  assert.equal((await postBody("/api/auth/login", {
    email: "sam@example.com",
    password: "a".repeat(73),
  })).status, 400);
  for (let attempt = 0; attempt < 9; attempt += 1) {
    assert.equal((await postBody("/api/auth/login")).status, 400);
  }
  assert.equal((await postBody("/api/auth/login")).status, 429);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    assert.equal((await postBody("/api/auth/register")).status, 400);
  }
  assert.equal((await postBody("/api/auth/register")).status, 429);
});
