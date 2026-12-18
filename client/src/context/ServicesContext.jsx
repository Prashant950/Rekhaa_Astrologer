import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../api';
import { DEFAULT_SERVICES, enhanceService } from '../data';

const ServicesCtx = createContext();
export const useServices = () => useContext(ServicesCtx);

const CHANNEL_NAME = 'acharya_rekhaa_sync';

export function emitLocalSync(type) {
  try {
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type, ts: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
  }
}

export function useLiveEvents(handlers) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
    let es = null;
    if (base) {
      try {
        es = new EventSource(`${base}/user/events`);
        for (const eventName of ['services_updated', 'appointments_updated', 'users_updated']) {
          es.addEventListener(eventName, (e) => {
            handlersRef.current?.[eventName]?.(e);
          });
        }
      } catch {
        // Ignore EventSource connection failure when offline
      }
    }

    let bc = null;
    try {
      if ('BroadcastChannel' in window) {
        bc = new BroadcastChannel(CHANNEL_NAME);
        bc.onmessage = (msg) => {
          const t = msg?.data?.type;
          if (t && handlersRef.current?.[t]) handlersRef.current[t](msg.data);
        };
      }
    } catch {
      // Ignore
    }

    return () => {
      es?.close();
      bc?.close();
    };
  }, []);
}

export function ServicesProvider({ children }) {
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [loadedFromApi, setLoadedFromApi] = useState(false);

  const refreshServices = useCallback(async () => {
    try {
      const r = await api.get('/user/services');
      if (Array.isArray(r.data)) {
        const mapped = r.data.map(enhanceService).filter(Boolean);
        setServices(mapped);
        setLoadedFromApi(true);
      }
    } catch {
      // Keep DEFAULT_SERVICES fallback if API is offline
    }
  }, []);

  useEffect(() => {
    refreshServices();
    const onFocus = () => refreshServices();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshServices]);

  useLiveEvents({
    services_updated: () => {
      refreshServices();
    },
  });

  return (
    <ServicesCtx.Provider value={{ services, loadedFromApi, refreshServices }}>
      {children}
    </ServicesCtx.Provider>
  );
}
