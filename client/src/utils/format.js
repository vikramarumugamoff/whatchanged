export function formatDate(value, options = {}) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: options.dateOnly ? undefined : "short",
  }).format(date);
}

export function serviceName(service, services = []) {
  if (service && typeof service === "object") return service.name ?? "Unknown service";
  return services.find((item) => item._id === service)?.name ?? "Unknown service";
}

export function titleCase(value = "") {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function initials(value = "") {
  return value
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}
