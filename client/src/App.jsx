import { useCallback, useEffect, useState } from "react";

const sections = [
  { key: "services", title: "Services" },
  { key: "deployments", title: "Deployments" },
  { key: "incidents", title: "Incidents" },
];

async function request(path, options) {
  const response = await fetch(`/api/${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

function App() {
  const [records, setRecords] = useState({ services: [], deployments: [], incidents: [] });
  const [form, setForm] = useState({ name: "", dependsOn: "", service: "", version: "", environment: "production", deployedBy: "", description: "", severity: "medium", cause: "" });
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const entries = await Promise.all(
        sections.map(async ({ key }) => [key, await request(key)])
      );
      setRecords(Object.fromEntries(entries));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event, type) {
    event.preventDefault();
    const body = { ...form };
    if (type === "services") {
      body.dependsOn = body.dependsOn ? [body.dependsOn] : [];
      delete body.service;
    } else {
      body.service = body.service;
      if (type === "deployments") {
        delete body.name;
        delete body.dependsOn;
        delete body.description;
        delete body.severity;
        delete body.cause;
      } else {
        delete body.name;
        delete body.dependsOn;
        delete body.version;
        delete body.environment;
        delete body.deployedBy;
      }
    }
    try {
      await request(type, { method: "POST", body: JSON.stringify(body) });
      setForm((current) => ({ ...current, name: "", dependsOn: "", version: "", deployedBy: "", description: "", cause: "" }));
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const serviceName = (id) => records.services.find((service) => service._id === id)?.name ?? "Unknown service";

  return (
    <main className="shell">
      <header className="hero">
        <div>
          <p className="eyebrow">OPERATIONS OVERVIEW</p>
          <h1>WhatChanged</h1>
          <p className="subtitle">A clear view of what shipped and what needs attention.</p>
        </div>
        <span className="live"><i /> Live tracker</span>
      </header>
      {error && <div className="error" role="alert">{error}</div>}
      <section className="stats">
        <article><span>Services</span><strong>{records.services.length}</strong></article>
        <article><span>Deployments</span><strong>{records.deployments.length}</strong></article>
        <article><span>Open incidents</span><strong>{records.incidents.filter((item) => item.status !== "resolved").length}</strong></article>
      </section>
      <div className="columns">
        <section className="panel">
          <h2>Services</h2>
          <form onSubmit={(event) => submit(event, "services")}>
            <label>Service name<input required name="name" value={form.name} onChange={update} placeholder="payments-api" /></label>
            <label>Depends on<select name="dependsOn" value={form.dependsOn} onChange={update}><option value="">No dependency</option>{records.services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}</select></label>
            <button type="submit">Add service</button>
          </form>
          <ul>{records.services.map((service) => <li key={service._id}><strong>{service.name}</strong><small>{service.dependsOn?.length ? `Depends on ${service.dependsOn.map((item) => item.name).join(", ")}` : "No dependencies"}</small></li>)}</ul>
        </section>
        <section className="panel">
          <h2>Record deployment</h2>
          <form onSubmit={(event) => submit(event, "deployments")}>
            <label>Service<select required name="service" value={form.service} onChange={update}><option value="">Select service</option>{records.services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}</select></label>
            <label>Version<input required name="version" value={form.version} onChange={update} placeholder="v2.4.1" /></label>
            <label>Environment<select name="environment" value={form.environment} onChange={update}><option>development</option><option>staging</option><option>production</option></select></label>
            <label>Deployed by<input required name="deployedBy" value={form.deployedBy} onChange={update} placeholder="Your name" /></label>
            <button type="submit">Add deployment</button>
          </form>
          <ul>{records.deployments.map((item) => <li key={item._id}><strong>{serviceName(item.service?._id)} · {item.version}</strong><small>{item.environment} · {item.deployedBy} · {new Date(item.deployedAt).toLocaleString()}</small></li>)}</ul>
        </section>
        <section className="panel">
          <h2>Report incident</h2>
          <form onSubmit={(event) => submit(event, "incidents")}>
            <label>Service<select required name="service" value={form.service} onChange={update}><option value="">Select service</option>{records.services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}</select></label>
            <label>Description<input required name="description" value={form.description} onChange={update} placeholder="What is happening?" /></label>
            <label>Severity<select name="severity" value={form.severity} onChange={update}><option>low</option><option>medium</option><option>high</option><option>critical</option></select></label>
            <label>Cause (optional)<input name="cause" value={form.cause} onChange={update} placeholder="Known cause" /></label>
            <button type="submit">Report incident</button>
          </form>
          <ul>{records.incidents.map((item) => <li key={item._id}><strong>{serviceName(item.service?._id)} · <span className={`severity ${item.severity}`}>{item.severity}</span></strong><small>{item.description} · {item.status} · {new Date(item.startedAt).toLocaleString()}</small></li>)}</ul>
        </section>
      </div>
    </main>
  );
}

export default App;
