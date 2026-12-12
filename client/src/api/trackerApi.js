async function request(path, options = {}) {
  const response = await fetch(`/api/${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? "The request could not be completed.");
  }
  return data;
}

export const trackerApi = {
  listServices: () => request("services"),
  listDeployments: () => request("deployments"),
  listIncidents: () => request("incidents"),
  createService: (service) =>
    request("services", { method: "POST", body: JSON.stringify(service) }),
  createDeployment: (deployment) =>
    request("deployments", { method: "POST", body: JSON.stringify(deployment) }),
  createIncident: (incident) =>
    request("incidents", { method: "POST", body: JSON.stringify(incident) }),
  getIncidentSuspects: (incidentId) =>
    request(`incidents/${encodeURIComponent(incidentId)}/suspects`),
  resolveIncident: (incidentId, cause) =>
    request(`incidents/${encodeURIComponent(incidentId)}/resolve`, {
      method: "PATCH",
      body: JSON.stringify({ cause }),
    }),
};
