const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function buildSuspectDeploymentQuery(incident) {
  const service = incident.service;
  const serviceId = service?._id ?? service;
  const dependencyIds = Array.isArray(service?.dependsOn)
    ? service.dependsOn.map((dependency) => dependency?._id ?? dependency)
    : [];
  const serviceIds = [...new Set([serviceId, ...dependencyIds].filter(Boolean).map(String))];
  const startedAt = new Date(incident.startedAt);
  const startedAtTime = startedAt.getTime();

  if (!serviceIds.length || Number.isNaN(startedAtTime)) {
    throw new TypeError("Incident service and a valid startedAt timestamp are required");
  }

  return {
    filter: {
      service: { $in: serviceIds },
      deployedAt: {
        $gte: new Date(startedAtTime - DAY_IN_MS),
        $lte: startedAt,
      },
    },
    sort: { deployedAt: -1 },
  };
}
