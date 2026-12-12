import assert from "node:assert/strict";
import test from "node:test";
import { buildSuspectDeploymentQuery } from "../src/services/suspectDeployments.js";

test("suspect query includes the incident service and only its direct dependencies", () => {
  const incident = {
    service: {
      _id: "service-a",
      dependsOn: [{ _id: "service-b" }, { _id: "service-b" }, { _id: "service-c" }],
    },
    startedAt: "2025-03-10T12:00:00.000Z",
  };

  const query = buildSuspectDeploymentQuery(incident);

  assert.deepEqual(query.filter.service, { $in: ["service-a", "service-b", "service-c"] });
  assert.deepEqual(query.sort, { deployedAt: -1 });
});

test("suspect query covers only the 24 hours ending at incident start", () => {
  const startedAt = new Date("2025-03-10T12:00:00.000Z");
  const query = buildSuspectDeploymentQuery({
    service: "service-a",
    startedAt,
  });

  assert.deepEqual(query.filter.deployedAt, {
    $gte: new Date("2025-03-09T12:00:00.000Z"),
    $lte: startedAt,
  });
});

test("suspect query rejects incidents without a usable service or start time", () => {
  assert.throws(
    () => buildSuspectDeploymentQuery({ service: null, startedAt: new Date() }),
    /service and a valid startedAt/,
  );
  assert.throws(
    () => buildSuspectDeploymentQuery({ service: "service-a", startedAt: "invalid" }),
    /service and a valid startedAt/,
  );
});
