import { useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useTracker } from "../context/TrackerContext.jsx";
import { formatDate, serviceName } from "../utils/format.js";

function IncidentsPage() {
  const { records, createRecord, loading } = useTracker();
  const [form, setForm] = useState({ service: "", description: "", severity: "medium", cause: "" });
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const created = await createRecord("createIncident", form);
    setSaving(false);
    if (created) setForm((current) => ({ ...current, description: "", cause: "" }));
  }

  return (
    <>
      <PageHeader eyebrow="SERVICE HEALTH" title="Incidents" description="Capture service disruptions and keep the context close to the timeline." />
      <div className="content-grid">
        <section className="surface-card form-card">
          <div className="section-heading"><div><h2>Report an incident</h2><p>Share what’s happening with your team.</p></div></div>
          <form className="stacked-form" onSubmit={submit}>
            <label>Service<select required name="service" value={form.service} onChange={update}><option value="">Select a service</option>{records.services.map((service) => <option value={service._id} key={service._id}>{service.name}</option>)}</select></label>
            <label>Description<input required minLength="1" maxLength="2000" name="description" value={form.description} onChange={update} placeholder="What is happening?" /></label>
            <label>Severity<select name="severity" value={form.severity} onChange={update}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label>
            <label>Known cause <span className="optional-label">Optional</span><input maxLength="2000" name="cause" value={form.cause} onChange={update} placeholder="Add context if you know the cause" /></label>
            <button className="button button-primary" type="submit" disabled={saving || !records.services.length}>{saving ? "Reporting…" : "Report incident"}</button>
            {!records.services.length && <span className="form-hint">Add a service before reporting an incident.</span>}
          </form>
        </section>

        <section className="surface-card list-card">
          <div className="section-heading"><div><h2>Incident log <span className="count-pill">{records.incidents.length}</span></h2><p>Newest reports first.</p></div></div>
          {records.incidents.length ? (
            <div className="incident-list">
              {records.incidents.map((incident) => (
                <Link className="incident-row" to={`/incidents/${incident._id}`} key={incident._id}>
                  <span className="incident-mark">!</span>
                  <div className="incident-row-copy"><strong>{incident.description}</strong><span>{serviceName(incident.service)} <span className="muted">·</span> {formatDate(incident.startedAt)}</span></div>
                  <span className="incident-badges"><StatusBadge kind="severity" value={incident.severity} /><StatusBadge value={incident.status} /></span>
                  <span className="row-chevron" aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          ) : <EmptyState title={loading ? "Loading incidents…" : "No incidents reported"} description={loading ? "Fetching your workspace data." : "When an incident occurs, capture it here."} />}
        </section>
      </div>
    </>
  );
}

export default IncidentsPage;
