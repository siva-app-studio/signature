/**
 * One person at a time: whoever opens an approval holds it until they leave, decide or go idle.
 *
 * The table lives in localStorage here, so two browser windows lock each other out. That is enough to try the design.
 * A real build keeps the same table on a server, which must decide who was first and refuse decisions from anyone else.
 */
export interface Holder {
  name: string;
  /** The window or phone that holds it. */
  device: string;
  since: number;
  /** Refreshed while the approval stays open, so a crash or a dead battery cannot block others. */
  seen: number;
}
export type LockTable = Record<string, Holder>;

/** How often an open approval says "still here", and how long others wait before they treat it as gone. */
export const BEAT_MS = 4000;
export const STALE_MS = 14000;
/** With no touch for this long, the approval is handed back. */
export const IDLE_MS = 5 * 60 * 1000;

const fresh = (h: Holder | undefined, now: number) => !!h && now - h.seen < STALE_MS;

/** Whoever else holds it, or undefined when it is free or yours. */
export function heldBy(table: LockTable, id: string, device: string, now: number): Holder | undefined {
  const h = table[id];
  return h && h.device !== device && fresh(h, now) ? h : undefined;
}

/** Takes or renews a lock. Returns the same table when somebody else has it. */
export function claim(table: LockTable, id: string, me: { name: string; device: string }, now: number): LockTable {
  if (heldBy(table, id, me.device, now)) return table;
  const mine = table[id];
  const since = mine?.device === me.device && fresh(mine, now) ? mine.since : now;
  return { ...table, [id]: { ...me, since, seen: now } };
}

/** Only the holder can let go. */
export function release(table: LockTable, id: string, device: string): LockTable {
  if (table[id]?.device !== device) return table;
  return Object.fromEntries(Object.entries(table).filter(([k]) => k !== id));
}

const KEY = "signature.locks";

export function readLocks(): LockTable {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") as LockTable; } catch { return {}; }
}
export function writeLocks(table: LockTable) {
  try { localStorage.setItem(KEY, JSON.stringify(table)); } catch { /* Private mode: locks then work inside this window only. */ }
}

/** Add ?as=Rohan%20Mehta to the address to be somebody else in a second window. */
export const ME = {
  name: new URLSearchParams(globalThis.location?.search ?? "").get("as")?.slice(0, 40).trim() || "You",
  device: globalThis.crypto.randomUUID(),
};

/** Rohan has one approval open when the app starts, so the locked state can be seen without a second window. */
export const DEMO = { id: "req0028127", name: "Rohan Mehta", device: "demo" };
