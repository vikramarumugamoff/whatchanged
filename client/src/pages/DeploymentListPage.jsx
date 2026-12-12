import { useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useTracker } from "../context/TrackerContext.jsx";
import { formatDate, serviceName, titleCase } from "../utils/format.js";

function DeploymentListPage() {
  const { records, createRecord, loading } = useTracker();
  const [form, setForm] = useState({ service: "", version: "", environment: "production", deployedBy: "" });
  const [saving, setSaving] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const created = await createRecord("createDeployment", form);
    setSaving(false);
    if (created) setForm((current) => ({ ...current, version: "", deployedBy: "" }));
  }

  return (
    <>
      <PageHeader eyebrow="RELEASE HISTORY" title="Deployments" description="A clear audit trail of what shipped, where it went, and who shipped it." />
      <div className="content-grid">
        <section className="surface-card form-card">
          <div className="section-heading"><div><h2>Record a deployment</h2><p>Keep your release history up to date.</p></div></div>
          <form className="stacked-form" onSubmit={submit}>
            <label>Service<select required name="service" value={form.service} onChange={update}><option value="">Select a service</option>{records.services.map((service) => <option value={service._id} key={service._id}>{service.name}</option>)}</select></label>
            <label>Version<input required maxLength="100" name="version" value={form.version} onChange={update} placeholder="e.g. v2.4.1" /></label>
            <label>Environment<select name="environment" value={form.environment} onChange={update}><option value="development">Development</option><option value="staging">Staging</option><option value="production">Production</option></select></label>
            <label>Deployed by<input required maxLength="120" name="deployedBy" value={form.deployedBy} onChange={update} placeholder="Your name" /></label>
            <button className="button button-primary" type="submit" disabled={saving || !records.services.length}>{saving ? "Recording…" : "Record deployment"}</button>
            {!records.services.length && <span className="form-hint">Add a service before recording a deployment.</span>}
          </form>
        </section>

        <section className="surface-card list-card">
          <div className="section-heading"><div><h2>Release history <span className="count-pill">{records.deployments.length}</span></h2><p>Newest deployments first.</p></div></div>
          {records.deployments.length ? (
            <div className="release-list">
              {records.deployments.map((deployment) => (
                <article className="release-row" key={deployment._id}>
                  <span className="activity-icon deployment-icon">↗</span>
                  <div className="release-copy"><strong>{serviceName(deployment.service)} <span className="version">· {deployment.version}</span></strong><span>{deployment.deployedBy} <span className="muted">deployed to</span> {titleCase(deployment.environment)}</span></div>
                  <time>{formatDate(deployment.deployedAt)}</time>
                </article>
              ))}
            </div>
          ) : <EmptyState title={loading ? "Loading deployments…" : "No deployments yet"} description={loading ? "Fetching your workspace data." : "Record your first deployment to start a release history."} />}
        </section>
      </div>
    </>
  );
}

export default DeploymentListPage;
