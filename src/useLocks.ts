import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BEAT_MS, claim, DEMO, heldBy, IDLE_MS, ME, readLocks, release, writeLocks, type Holder, type LockTable } from "./locks";

export interface Locks {
  /** Approvals somebody else has open. */
  held: Record<string, Holder>;
  /** Opens an approval for this person. False when somebody else has it. */
  hold: (id: string) => boolean;
  letGo: (id: string) => void;
  /** Ask to be told when an approval is free. */
  watch: (id: string) => void;
  watching: string[];
}

export function useLocks(onFree: (id: string) => void): Locks {
  const [table, setTable] = useState<LockTable>(readLocks);
  const [now, setNow] = useState(Date.now);
  const [watching, setWatching] = useState<string[]>([]);
  const [demo, setDemo] = useState<Holder | null>(() => ({ name: DEMO.name, device: DEMO.device, since: Date.now() - 2 * 60 * 1000, seen: 0 }));
  const mine = useRef(new Set<string>());

  const refresh = useCallback(() => { setTable(readLocks()); setNow(Date.now()); }, []);
  const change = useCallback((f: (t: LockTable) => LockTable) => { writeLocks(f(readLocks())); refresh(); }, [refresh]);

  // Say "still here" for whatever is open, and notice when others arrive, leave or vanish.
  useEffect(() => {
    const beat = setInterval(() => change((t) => [...mine.current].reduce((all, id) => claim(all, id, ME, Date.now()), t)), BEAT_MS);
    const leave = () => writeLocks([...mine.current].reduce((all, id) => release(all, id, ME.device), readLocks()));
    addEventListener("storage", refresh);
    addEventListener("pagehide", leave);
    return () => { clearInterval(beat); removeEventListener("storage", refresh); removeEventListener("pagehide", leave); };
  }, [change, refresh]);

  const last = useRef<Record<string, Holder>>({});
  const held = useMemo(() => {
    const all: Record<string, Holder> = demo ? { [DEMO.id]: demo } : {};
    for (const id of Object.keys(table)) {
      const h = heldBy(table, id, ME.device, now);
      if (h) all[id] = h;
    }
    // Same people holding the same things: keep the old object, so a heartbeat does not redraw the app.
    const key = (x: Record<string, Holder>) => Object.entries(x).map(([id, h]) => `${id} ${h.device}`).sort().join();
    if (key(all) !== key(last.current)) last.current = all;
    return last.current;
  }, [table, now, demo]);

  // The sample holder closes it a few seconds after someone asks to be told.
  const demoWatched = watching.includes(DEMO.id) && !!demo;
  useEffect(() => {
    if (!demoWatched) return;
    const t = setTimeout(() => setDemo(null), 6000);
    return () => clearTimeout(t);
  }, [demoWatched]);

  useEffect(() => {
    const free = watching.filter((id) => !held[id]);
    if (!free.length) return;
    setWatching((w) => w.filter((id) => !free.includes(id)));
    free.forEach(onFree);
  }, [held, watching, onFree]);

  const heldNow = useRef(held);
  heldNow.current = held;
  const hold = useCallback((id: string) => {
    if (heldNow.current[id] || heldBy(readLocks(), id, ME.device, Date.now())) { refresh(); return false; }
    mine.current.add(id);
    change((t) => claim(t, id, ME, Date.now()));
    return true;
  }, [change, refresh]);
  const letGo = useCallback((id: string) => {
    if (!mine.current.delete(id)) return;
    change((t) => release(t, id, ME.device));
  }, [change]);
  const watch = useCallback((id: string) => setWatching((w) => (w.includes(id) ? w : [...w, id])), []);

  return useMemo(() => ({ held, hold, letGo, watch, watching }), [held, hold, letGo, watch, watching]);
}

/** Holds an approval while its page is open and active. "idle" means it was handed back after five quiet minutes. */
export function useHold(locks: Locks, id: string, needed: boolean): { state: "open" | "locked" | "idle"; resume: () => void } {
  const { hold, letGo, held } = locks;
  const [idle, setIdle] = useState(false);
  const [got, setGot] = useState(() => !held[id]);

  useEffect(() => {
    if (!needed || idle) return;
    setGot(hold(id));
    let t = setTimeout(() => setIdle(true), IDLE_MS);
    const active = () => { clearTimeout(t); t = setTimeout(() => setIdle(true), IDLE_MS); };
    const events = ["pointerdown", "keydown", "wheel", "touchmove"] as const;
    events.forEach((e) => addEventListener(e, active, { passive: true }));
    return () => { clearTimeout(t); events.forEach((e) => removeEventListener(e, active)); letGo(id); };
    // `held[id]` coming or going is what makes a waiting page try again.
  }, [hold, letGo, id, needed, idle, !!held[id]]);

  const resume = useCallback(() => setIdle(false), []);
  if (!needed) return { state: "open", resume };
  if (held[id] || !got) return { state: idle && !held[id] ? "idle" : "locked", resume };
  return { state: idle ? "idle" : "open", resume };
}
