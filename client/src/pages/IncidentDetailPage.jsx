import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { trackerApi } from "../api/trackerApi.js";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useTracker } from "../context/TrackerContext.jsx";
import { formatDate, serviceName } from "../utils/format.js";

function IncidentDetailPage() {
  const { incidentId } = useParams();
  const { records, loading, refresh } = useTracker();
  const incident = records.incidents.find((item) => item._id === incidentId);
  const [suspects, setSuspects] = useState([]);
  const [suspectsLoading, setSuspectsLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [cause, setCause] = useState(incident?.cause ?? "");
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    setCause(incident?.cause ?? "");
  }, [incident?._id, incident?.cause]);

  useEffect(() => {
    if (!incident) return undefined;

    let active = true;
    setSuspectsLoading(true);
    trackerApi.getIncidentSuspects(incidentId)
      .then((deployments) => {
        if (active) {
          setSuspects(deployments);
          setPageError("");
        }
      })
      .catch((error) => {
        if (active) setPageError(error.message);
      })
      .finally(() => {
        if (active) setSuspectsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [incidentId, incident?._id]);

  async function resolveIncident(event) {
    event.preventDefault();
    setResolving(true);
    setPageError("");
    try {
      await trackerApi.resolveIncident(incidentId, cause);
      await refresh();
    } catch (error) {
      setPageError(error.message);
    } finally {
      setResolving(false);
    }
  }

  if (loading && !incident) {
    return <EmptyState title="Loading incident…" description="Fetching incident details." />;
  }

  if (!incident) {
    return (
      <>
        <PageHeader eyebrow="INCIDENT LOG" title="Incident not found" description="This incident may have been removed or the link may be incorrect." />
        <Link className="button button-secondary" to="/incidents">← Back to incidents</Link>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={<Link className="back-link" to="/incidents">←&nbsp; All incidents</Link>}
        title={incident.description}
        description={`Reported ${formatDate(incident.startedAt)} for ${serviceName(incident.service)}`}
        action={<StatusBadge value={incident.status} />}
      />
      {pageError && <div className="error-banner" role="alert">{pageError}</div>}
      <div className="detail-grid">
        <section className="surface-card detail-card">
          <div className="section-heading"><div><h2>Incident overview</h2><p>Current status and impact details.</p></div></div>
          <dl className="detail-list">
            <div><dt>Service</dt><dd>{serviceName(incident.service)}</dd></div>
            <div><dt>Severity</dt><dd><StatusBadge kind="severity" value={incident.severity} /></dd></div>
            <div><dt>Status</dt><dd><StatusBadge value={incident.status} /></dd></div>
            <div><dt>Started</dt><dd>{formatDate(incident.startedAt)}</dd></div>
          </dl>
        </section>
        <section className="surface-card detail-card">
          <div className="section-heading"><div><h2>What happened</h2><p>Incident description and known cause.</p></div></div>
          <div className="detail-description"><span className="detail-label">Description</span><p>{incident.description}</p></div>
          <div className="detail-description"><span className="detail-label">Known cause</span><p>{incident.cause || "No cause has been recorded yet."}</p></div>
        </section>
        <section className="surface-card detail-card">
          <div className="section-heading"><div><h2>Suspect deployments</h2><p>Changes to this service and its direct dependencies in the 24 hours before the incident.</p></div></div>
          {suspectsLoading ? (
            <EmptyState title="Loading deployments…" description="Checking recent changes." />
          ) : suspects.length ? (
            <div className="release-list">
              {suspects.map((deployment) => (
                <article className="release-row" key={deployment._id}>
                  <span className="activity-icon deployment-icon">↗</span>
                  <div className="release-copy">
                    <strong>{serviceName(deployment.service)} <span className="version">· {deployment.version}</span></strong>
                    <span>{deployment.deployedBy}</span>
                  </div>
                  <time>{formatDate(deployment.deployedAt)}</time>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="No suspect deployments" description="No deployments were found in the 24 hours before this incident." />
          )}
        </section>
        <section className="surface-card detail-card">
          <div className="section-heading"><div><h2>Resolve incident</h2><p>Record the cause when the incident is resolved.</p></div></div>
          {incident.status === "resolved" ? (
            <div className="resolved-note"><StatusBadge value="resolved" /><p>This incident has been resolved.</p></div>
          ) : (
            <form className="stacked-form" onSubmit={resolveIncident}>
              <label>Cause <span className="optional-label">Optional</span>
                <textarea maxLength="2000" rows="4" value={cause} onChange={(event) => setCause(event.target.value)} placeholder="What caused the incident?" />
              </label>
              <button className="button button-primary" type="submit" disabled={resolving}>{resolving ? "Resolving…" : "Resolve incident"}</button>
            </form>
          )}
        </section>
        <section className="surface-card detail-card timeline-card">
          <div className="section-heading"><div><h2>Timeline</h2><p>Events recorded for this incident.</p></div></div>
          <div className="timeline-entry">
            <span className="timeline-dot" />
            <span><strong>Incident reported</strong><small>{formatDate(incident.startedAt)} · {serviceName(incident.service)}</small></span>
          </div>
        </section>
      </div>
    </>
  );
}

export default IncidentDetailPage;
