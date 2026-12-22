"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { TraderSession } from "@/lib/types";

interface SessionContextValue {
  session: TraderSession | null;
  ready: boolean;
  signIn: (next: TraderSession) => void;
  signOut: () => void;
}

const STORAGE_KEY = "tradeattest_trader_session";

const SessionContext = createContext<SessionContextValue>({
  session: null,
  ready: false,
  signIn: () => {},
  signOut: () => {},
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<TraderSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TraderSession;
        if (parsed?.address) {
          setSession(parsed);
        }
      }
    } catch {
      // Ignore storage parsing errors
    } finally {
      setReady(true);
    }
  }, []);

  const signIn = (next: TraderSession) => {
    setSession(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const signOut = () => {
    setSession(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <SessionContext.Provider value={{ session, ready, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useTraderSession() {
  return useContext(SessionContext);
}
