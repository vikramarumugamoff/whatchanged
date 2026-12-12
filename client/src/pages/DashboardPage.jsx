import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useTracker } from "../context/TrackerContext.jsx";
import { formatDate, serviceName } from "../utils/format.js";

function DashboardPage() {
  const { records, loading } = useTracker();
  const { user } = useAuth();
  const openIncidents = records.incidents.filter((incident) => incident.status !== "resolved");
  const recentDeployments = records.deployments.slice(0, 4);
  const recentIncidents = records.incidents.slice(0, 4);

  return (
    <>
      <PageHeader
        eyebrow="YOUR OPERATIONS, AT A GLANCE"
        title="Operations overview"
        description={`Welcome back, ${user.displayName}. Here’s what’s happening across your services today.`}
        action={<Link className="button button-primary" to="/deployments">＋&nbsp; New deployment</Link>}
      />

      <section className="metric-grid" aria-label="Workspace summary">
        <article className="metric-card">
          <div className="metric-top"><span className="metric-label">Total services</span><span className="metric-symbol">S</span></div>
          <strong className="metric-value">{loading ? "—" : records.services.length}</strong>
          <span className="metric-note">Tracked in your workspace</span>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span className="metric-label">Deployments</span><span className="metric-symbol">↗</span></div>
          <strong className="metric-value">{loading ? "—" : records.deployments.length}</strong>
          <span className="metric-note">All recorded releases</span>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span className="metric-label">Open incidents</span><span className="metric-symbol">!</span></div>
          <strong className={`metric-value${openIncidents.length ? " has-alert" : ""}`}>{loading ? "—" : openIncidents.length}</strong>
          <span className="metric-note">Needs attention right now</span>
        </article>
        <article className="metric-card">
          <div className="metric-top"><span className="metric-label">Resolved incidents</span><span className="metric-symbol">✓</span></div>
          <strong className="metric-value">{loading ? "—" : records.incidents.length - openIncidents.length}</strong>
          <span className="metric-note">All time</span>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="surface-card activity-card">
          <div className="section-heading">
            <div><h2>Recent deployments</h2><p>The latest changes shipped to your services.</p></div>
            <Link className="text-link" to="/deployments">View all <span aria-hidden="true">→</span></Link>
          </div>
          {recentDeployments.length ? (
            <div className="activity-list">
              {recentDeployments.map((deployment) => (
                <div className="activity-row" key={deployment._id}>
                  <span className="activity-icon deployment-icon">↗</span>
                  <div className="activity-copy"><strong>{serviceName(deployment.service)} <span className="version">· {deployment.version}</span></strong><span>{deployment.deployedBy} deployed to {deployment.environment}</span></div>
                  <time>{formatDate(deployment.deployedAt)}</time>
                </div>
              ))}
            </div>
          ) : <EmptyState title="No deployments yet" description="Your latest releases will show up here." />}
        </article>

        <article className="surface-card incidents-card">
          <div className="section-heading">
            <div><h2>Incident watch</h2><p>Keep track of what needs attention.</p></div>
            <Link className="text-link" to="/incidents">View all <span aria-hidden="true">→</span></Link>
          </div>
          {recentIncidents.length ? (
            <div className="incident-watch-list">
              {recentIncidents.map((incident) => (
                <Link className="incident-watch-row" to={`/incidents/${incident._id}`} key={incident._id}>
                  <span className="incident-mark">!</span>
                  <span className="incident-watch-copy"><strong>{incident.description}</strong><small>{serviceName(incident.service)} · {formatDate(incident.startedAt)}</small></span>
                  <StatusBadge value={incident.status} />
                </Link>
              ))}
            </div>
          ) : <EmptyState title="All quiet" description="Reported incidents will appear here." />}
        </article>
      </section>

      <section className="surface-card service-overview">
        <div className="section-heading">
          <div><h2>Your services</h2><p>Services connected to your deployment activity.</p></div>
          <Link className="text-link" to="/services">Manage services <span aria-hidden="true">→</span></Link>
        </div>
        {records.services.length ? (
          <div className="service-chip-grid">
            {records.services.slice(0, 6).map((service) => (
              <Link className="service-chip" to="/services" key={service._id}>
                <span className="service-avatar">{service.name.slice(0, 1).toUpperCase()}</span>
                <span><strong>{service.name}</strong><small>{service.dependsOn?.length ? `${service.dependsOn.length} dependencies` : "No dependencies"}</small></span>
              </Link>
            ))}
          </div>
        ) : <EmptyState title="Add your first service" description="Start by registering a service you want to track." />}
      </section>
    </>
  );
}

export default DashboardPage;
