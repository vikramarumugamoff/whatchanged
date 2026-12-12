import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { trackerApi } from "../api/trackerApi.js";
import { useAuth } from "./AuthContext.jsx";

const TrackerContext = createContext(null);

export function TrackerProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [records, setRecords] = useState({
    services: [],
    deployments: [],
    incidents: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!user) {
      setRecords({ services: [], deployments: [], incidents: [] });
      setLoading(false);
      setError("");
      return;
    }
    setLoading(true);
    try {
      const [services, deployments, incidents] = await Promise.all([
        trackerApi.listServices(),
        trackerApi.listDeployments(),
        trackerApi.listIncidents(),
      ]);
      setRecords({ services, deployments, incidents });
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) refresh();
  }, [authLoading, refresh]);

  const createRecord = useCallback(async (type, payload) => {
    setError("");
    try {
      await trackerApi[type](payload);
      await refresh();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }, [refresh]);

  const value = useMemo(
    () => ({ records, loading, error, refresh, createRecord }),
    [records, loading, error, refresh, createRecord],
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
}

export function useTracker() {
  const context = useContext(TrackerContext);
  if (!context) {
    throw new Error("useTracker must be used inside TrackerProvider.");
  }
  return context;
}
