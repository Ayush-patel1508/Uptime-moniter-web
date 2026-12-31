import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from '../api/monitors.js';

const REFRESH_MS = 30_000;

export function useMonitors() {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  // Bumped by every fetch and change, so a slow, older response is ignored.
  const version = useRef(0);

  const refresh = useCallback(async () => {
    const requested = ++version.current;
    setRefreshing(true);
    try {
      const data = await api.listMonitors();
      if (requested === version.current) {
        setMonitors(data);
        setError('');
      }
    } catch (err) {
      if (requested === version.current) setError(api.getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  const applyChange = useCallback((update) => {
    version.current += 1;
    setMonitors(update);
    setActionError('');
  }, []);

  // Errors are thrown to the form, which shows them next to the inputs.
  const add = useCallback(
    async (payload) => {
      const created = await api.createMonitor(payload);
      applyChange((list) => [created, ...list.filter((m) => m._id !== created._id)]);
    },
    [applyChange],
  );

  const ping = useCallback(
    async (id) => {
      try {
        const updated = await api.pingMonitor(id);
        applyChange((list) => list.map((m) => (m._id === id ? updated : m)));
      } catch (err) {
        setActionError(api.getErrorMessage(err));
      }
    },
    [applyChange],
  );

  const remove = useCallback(
    async (id) => {
      try {
        await api.deleteMonitor(id);
        applyChange((list) => list.filter((m) => m._id !== id));
      } catch (err) {
        setActionError(api.getErrorMessage(err));
      }
    },
    [applyChange],
  );

  return { monitors, loading, refreshing, error: actionError || error, refresh, add, ping, remove };
}
