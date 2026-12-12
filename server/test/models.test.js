import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Deployment from "../src/models/Deployment.js";
import Incident from "../src/models/Incident.js";
import Service from "../src/models/Service.js";
import User from "../src/models/User.js";

const serviceId = new mongoose.Types.ObjectId();

test("Service requires a non-empty name and rejects itself as a dependency", async () => {
  const missingName = new Service({});
  await assert.rejects(missingName.validate(), /name/);

  const service = new Service({ name: " API ", dependsOn: [] });
  assert.equal(service.name, "API");
  service.dependsOn = [service._id];
  await assert.rejects(service.validate(), /cannot depend on itself/);
});

test("Deployment validates required fields and supported environments", async () => {
  await assert.rejects(new Deployment({}).validate(), /service/);
  const invalid = new Deployment({
    service: serviceId,
    version: "v1",
    environment: "test",
    deployedBy: "on-call",
  });
  await assert.rejects(invalid.validate(), /environment/);

  const valid = new Deployment({
    service: serviceId,
    version: "v1",
    environment: "production",
    deployedBy: "on-call",
  });
  await valid.validate();
  assert.ok(valid.deployedAt instanceof Date);
});

test("Incident validates enum values and supplies status and start time defaults", async () => {
  const invalid = new Incident({
    service: serviceId,
    description: "API unavailable",
    severity: "urgent",
  });
  await assert.rejects(invalid.validate(), /severity/);

  const valid = new Incident({
    service: serviceId,
    description: "API unavailable",
    severity: "critical",
  });
  await valid.validate();
  assert.equal(valid.status, "open");
  assert.ok(valid.startedAt instanceof Date);
});

test("User validates role and excludes password hashes from JSON", async () => {
  const user = new User({
    displayName: "Test User",
    email: "test@example.com",
    passwordHash: "hashed-secret",
  });
  await user.validate();

  const serialized = JSON.stringify(user);
  assert.equal(serialized.includes("hashed-secret"), false);
  assert.equal(user.toJSON().role, "user");
});

test("User rejects roles other than user or admin", async () => {
  const user = new User({
    displayName: "Test User",
    email: "test@example.com",
    passwordHash: "hashed-secret",
    role: "superadmin",
  });
  await assert.rejects(user.validate(), /role/);
});
