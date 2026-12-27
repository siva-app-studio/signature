import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Approval, Decision, Outcome } from "./data";
import { historyOf, pendingOf, type Decisions } from "./lib";

interface Store {
  decisions: Decisions;
  pending: Approval[];
  history: Decision[];
  decide: (ids: string[], outcome: Outcome, reason?: string) => void;
  undo: (ids: string[]) => void;
  /** Selecting several rows swaps the tab bar for an Approve button. */
  tabsHidden: boolean;
  hideTabs: (hidden: boolean) => void;
  recent: string[];
  remember: (query: string) => void;
  forget: () => void;
}

const Context = createContext<Store | null>(null);

const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Everything lives in memory. Swap this for the Concur and ServiceNow APIs to make the app real. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisions] = useState<Decisions>({});
  const [tabsHidden, hideTabs] = useState(false);
  const [recent, setRecent] = useState(["Laptop", "Priya Raman", "CHG0041872"]);

  const decide = useCallback((ids: string[], outcome: Outcome, reason?: string) => {
    const time = clock();
    setDecisions((all) => ({ ...all, ...Object.fromEntries(ids.map((id) => [id, { outcome, reason, time }])) }));
  }, []);
  const undo = useCallback((ids: string[]) => {
    setDecisions((all) => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.includes(id))));
  }, []);
  const remember = useCallback((q: string) => {
    setRecent((all) => [q, ...all.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5));
  }, []);
  const forget = useCallback(() => setRecent([]), []);

  const value = useMemo<Store>(
    () => ({ decisions, pending: pendingOf(decisions), history: historyOf(decisions), decide, undo, tabsHidden, hideTabs, recent, remember, forget }),
    [decisions, decide, undo, tabsHidden, recent, remember, forget],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error("useStore needs a StoreProvider above it");
  return store;
}
