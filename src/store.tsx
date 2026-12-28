import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { APPROVALS, type Approval, type Decision, type Outcome } from "./data";
import { historyOf, pendingOf, type Decisions, type Parked, type ParkedMap } from "./lib";
import { useLocks, type Locks } from "./useLocks";

/** After one Face ID check, ready approvals skip it for this long. Agree the length with your security team. */
const UNLOCK_MS = 5 * 60 * 1000;

export type FaceState = "idle" | "scanning" | "passed";

export interface Message {
  text: string;
  /** Approvals that Undo puts back. */
  undo?: string[];
  /** An approval to open from the message. */
  open?: string;
}

interface Review {
  ids: string[];
  started: number;
}

interface Store {
  decisions: Decisions;
  pending: Approval[];
  parked: ParkedMap;
  history: Decision[];
  decide: (ids: string[], outcome: Outcome, reason?: string, comment?: string) => void;
  undo: (ids: string[]) => void;
  park: (id: string, type: Parked["type"], text: string) => void;
  unpark: (id: string) => void;
  /** Resolves true once the person is confirmed. `always` asks again even inside the five minutes. */
  verify: (always?: boolean) => Promise<boolean>;
  face: FaceState;
  /** The run started with Start review: one approval after another. */
  review: Review;
  startReview: (ids: string[]) => void;
  locks: Locks;
  message: Message | null;
  say: (message: Message | null) => void;
  /** Selecting several rows swaps the tab bar for an Approve button. */
  tabsHidden: boolean;
  hideTabs: (hidden: boolean) => void;
  recent: string[];
  remember: (query: string) => void;
  forget: () => void;
}

const Context = createContext<Store | null>(null);

const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const without = <T,>(all: Record<string, T>, ids: string[]) => Object.fromEntries(Object.entries(all).filter(([id]) => !ids.includes(id)));

/** Everything lives in memory. Swap this for the Concur and ServiceNow APIs to make the app real. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisions] = useState<Decisions>({});
  const [parked, setParked] = useState<ParkedMap>({});
  const [face, setFace] = useState<FaceState>("idle");
  const [review, setReview] = useState<Review>({ ids: [], started: 0 });
  const [message, say] = useState<Message | null>(null);
  const [tabsHidden, hideTabs] = useState(false);
  const [recent, setRecent] = useState(["Laptop", "Priya Raman", "CHG0041872"]);
  const locks = useLocks(useCallback((id: string) => {
    const item = APPROVALS.find((a) => a.id === id);
    if (item) say({ text: `${item.short} is free now`, open: id });
  }, []));
  const unlockedUntil = useRef(0);
  const scanning = useRef(false);

  const decide = useCallback((ids: string[], outcome: Outcome, reason?: string, comment?: string) => {
    const time = clock();
    setDecisions((all) => ({ ...all, ...Object.fromEntries(ids.map((id) => [id, { outcome, reason, comment: comment?.trim() || undefined, time }])) }));
    setParked((all) => without(all, ids));
  }, []);
  const undo = useCallback((ids: string[]) => setDecisions((all) => without(all, ids)), []);
  const park = useCallback((id: string, type: Parked["type"], text: string) => setParked((all) => ({ ...all, [id]: { type, text, time: clock() } })), []);
  const unpark = useCallback((id: string) => setParked((all) => without(all, [id])), []);
  const startReview = useCallback((ids: string[]) => setReview({ ids, started: Date.now() }), []);

  // Stands in for the system Face ID prompt. A real build calls a biometric plugin here and resolves false when it fails.
  const verify = useCallback(async (always = false) => {
    if (scanning.current) return false;
    if (!always && Date.now() < unlockedUntil.current) return true;
    scanning.current = true;
    setFace("scanning");
    await wait(900);
    unlockedUntil.current = Date.now() + UNLOCK_MS;
    setFace("passed");
    await wait(350);
    scanning.current = false;
    setTimeout(() => setFace((f) => (f === "passed" ? "idle" : f)), 300);
    return true;
  }, []);

  const remember = useCallback((q: string) => {
    setRecent((all) => [q, ...all.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 5));
  }, []);
  const forget = useCallback(() => setRecent([]), []);

  const value = useMemo<Store>(
    () => ({ decisions, pending: pendingOf(decisions), parked, history: historyOf(decisions), decide, undo, park, unpark, verify, face, review, startReview, locks, message, say, tabsHidden, hideTabs, recent, remember, forget }),
    [decisions, parked, decide, undo, park, unpark, verify, face, review, startReview, locks, message, tabsHidden, recent, remember, forget],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useStore(): Store {
  const store = useContext(Context);
  if (!store) throw new Error("useStore needs a StoreProvider above it");
  return store;
}
