async function request(path, options = {}) {
  const response = await fetch(`/api/${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? "The request could not be completed.");
  }
  return data;
}

export const trackerApi = {
  getCurrentUser: () => request("auth/me"),
  register: (details) =>
    request("auth/register", { method: "POST", body: JSON.stringify(details) }),
  login: (credentials) =>
    request("auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  logout: () => request("auth/logout", { method: "POST" }),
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
