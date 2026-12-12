import { Link, useParams } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useTracker } from "../context/TrackerContext.jsx";
import { formatDate, serviceName } from "../utils/format.js";

function IncidentDetailPage() {
  const { incidentId } = useParams();
  const { records, loading } = useTracker();
  const incident = records.incidents.find((item) => item._id === incidentId);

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
