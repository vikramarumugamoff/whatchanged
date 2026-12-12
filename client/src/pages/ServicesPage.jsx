import { useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useTracker } from "../context/TrackerContext.jsx";

function ServicesPage() {
  const { records, createRecord, loading } = useTracker();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [dependsOn, setDependsOn] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const created = await createRecord("createService", {
      name: name.trim(),
      dependsOn: dependsOn ? [dependsOn] : [],
    });
    setSaving(false);
    if (created) {
      setName("");
      setDependsOn("");
    }
  }

  return (
    <>
      <PageHeader eyebrow="WORKSPACE" title="Services" description="The building blocks behind your product and the dependencies between them." />
      <div className="content-grid">
        {user.role === "admin" && <section className="surface-card form-card">
          <div className="section-heading"><div><h2>Add a service</h2><p>Register a service to connect deployments and incidents.</p></div></div>
          <form className="stacked-form" onSubmit={submit}>
            <label>Service name<input required maxLength="120" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. payments-api" /></label>
            <label>Depends on <span className="optional-label">Optional</span>
              <select value={dependsOn} onChange={(event) => setDependsOn(event.target.value)}>
                <option value="">No dependency</option>
                {records.services.map((service) => <option value={service._id} key={service._id}>{service.name}</option>)}
              </select>
            </label>
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Adding service…" : "Add service"}</button>
          </form>
        </section>}

        <section className={`surface-card list-card${user.role !== "admin" ? " full-width" : ""}`}>
          <div className="section-heading"><div><h2>All services <span className="count-pill">{records.services.length}</span></h2><p>Your registered services and dependencies.</p></div></div>
          {records.services.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Service</th><th>Dependencies</th><th>Deployments</th></tr></thead>
                <tbody>
                  {records.services.map((service) => {
                    const deployments = records.deployments.filter((item) => item.service?._id === service._id || item.service === service._id).length;
                    return (
                      <tr key={service._id}>
                        <td><span className="table-primary"><span className="service-avatar">{service.name.slice(0, 1).toUpperCase()}</span><strong>{service.name}</strong></span></td>
                        <td>{service.dependsOn?.length ? service.dependsOn.map((dependency) => dependency.name ?? "Service").join(", ") : <span className="muted">None</span>}</td>
                        <td><span className="count-pill">{deployments}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title={loading ? "Loading services…" : "No services yet"} description={loading ? "Fetching your workspace data." : "Use the form to add your first service."} />}
        </section>
      </div>
    </>
  );
}

export default ServicesPage;
