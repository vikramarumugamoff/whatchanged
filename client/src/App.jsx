import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { TrackerProvider } from "./context/TrackerContext.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import DeploymentListPage from "./pages/DeploymentListPage.jsx";
import IncidentDetailPage from "./pages/IncidentDetailPage.jsx";
import IncidentsPage from "./pages/IncidentsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";

function AuthRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading">Checking your session…</div>;
  return user ? <Navigate to="/" replace /> : children;
}

function ProtectedApp() {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading">Checking your session…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <TrackerProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/deployments" element={<DeploymentListPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/incidents/:incidentId" element={<IncidentDetailPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </TrackerProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthRoute><LoginPage /></AuthRoute>} />
          <Route path="/register" element={<AuthRoute><RegisterPage /></AuthRoute>} />
          <Route path="/*" element={<ProtectedApp />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
