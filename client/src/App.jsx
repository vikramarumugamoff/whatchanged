import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import { TrackerProvider } from "./context/TrackerContext.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import DeploymentListPage from "./pages/DeploymentListPage.jsx";
import IncidentDetailPage from "./pages/IncidentDetailPage.jsx";
import IncidentsPage from "./pages/IncidentsPage.jsx";
import ServicesPage from "./pages/ServicesPage.jsx";

function App() {
  return (
    <TrackerProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </TrackerProvider>
  );
}

export default App;
