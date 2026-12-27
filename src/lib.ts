import { APPROVALS, PAST, type Approval, type Decision, type Kind, type Outcome } from "./data";

export type Scope = Kind | "all";

export interface Decided {
  outcome: Outcome;
  reason?: string;
  time: string;
}

/** Decisions made in this session, newest last. Keys are approval ids. */
export type Decisions = Record<string, Decided>;

export const pendingOf = (decisions: Decisions, all: Approval[] = APPROVALS) => all.filter((a) => !decisions[a.id]);

export const inScope = <T extends { kind: Kind }>(items: T[], scope: Scope) =>
  scope === "all" ? items : items.filter((i) => i.kind === scope);

export function countByScope(items: { kind: Kind }[]): Record<Scope, number> {
  const n = (k: Kind) => items.filter((i) => i.kind === k).length;
  return { all: items.length, expense: n("expense"), change: n("change"), request: n("request") };
}

const nextStep = (a: Approval) => a.steps.find((s) => s.state === "next")?.name ?? "The next approver";
export { nextStep };

/** "One expense, one change": the line under "2 due today". */
export function describeDue(items: { kind: Kind }[]): string {
  const words = ["No", "One", "Two", "Three", "Four", "Five", "Six"];
  const c = countByScope(items);
  const text = (["expense", "change", "request"] as const)
    .filter((k) => c[k])
    .map((k) => `${(words[c[k]] ?? String(c[k])).toLowerCase()} ${k}${c[k] > 1 ? "s" : ""}`)
    .join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Neighbours for the previous and next buttons. A decided approval has none before it. */
export function neighbours(id: string, pending: Approval[]): { previous?: Approval; next?: Approval } {
  const at = pending.findIndex((a) => a.id === id);
  if (at < 0) return { next: pending[0] };
  return { previous: pending[at - 1], next: pending[at + 1] };
}

/** What "Review next" opens after a decision: the one that followed it, else the first still waiting. */
export function reviewNext(id: string, decisions: Decisions): Approval | undefined {
  const at = APPROVALS.findIndex((a) => a.id === id);
  const waiting = pendingOf(decisions).filter((a) => a.id !== id);
  return waiting.find((a) => APPROVALS.indexOf(a) > at) ?? waiting[0];
}

function noteFor(a: Approval, d: Decided): string {
  if (d.outcome === "approved") return `Approved, now with ${nextStep(a)}`;
  const verb = d.outcome === "back" ? "Sent back" : "Rejected";
  return d.reason && d.reason !== "Something else" ? `${verb}, ${d.reason.charAt(0).toLowerCase()}${d.reason.slice(1)}` : `${verb} to ${a.requester.first}`;
}

/** This session's decisions, newest first, followed by older ones. */
export function historyOf(decisions: Decisions): Decision[] {
  const now = Object.entries(decisions)
    .map(([id, d]): Decision | undefined => {
      const a = APPROVALS.find((x) => x.id === id);
      return a && { id, kind: a.kind, title: a.short, outcome: d.outcome, note: noteFor(a, d), day: "Today", time: d.time };
    })
    .filter((d): d is Decision => !!d)
    .reverse();
  return [...now, ...PAST];
}

export function byDay(history: Decision[]): [day: string, items: Decision[]][] {
  const days = new Map<string, Decision[]>();
  for (const d of history) days.set(d.day, [...(days.get(d.day) ?? []), d]);
  return [...days];
}

// ---- Search

const plain = (s: string) => s.toLowerCase().replace(/[₹,]/g, "");
export const wordsOf = (q: string) => plain(q).split(/\s+/).filter(Boolean);

const KIND_WORDS: Record<Kind, string> = { expense: "expenses", change: "changes", request: "requests" };

export function matchesApproval(a: Approval, words: string[]): boolean {
  const text = plain(
    [a.title, a.summary, a.requester.name, a.requester.team, a.value, a.reference, ...a.chips, a.flag, a.flag && "flagged", a.due === "today" && "due today", KIND_WORDS[a.kind]]
      .filter(Boolean)
      .join(" "),
  );
  return words.every((w) => text.includes(w));
}

export function matchesDecision(d: Decision, words: string[]): boolean {
  const text = plain([d.title, d.note, d.day, KIND_WORDS[d.kind]].join(" "));
  return words.every((w) => text.includes(w));
}

/** Splits text around the first match so it can be highlighted. */
export function highlight(text: string, query: string): [before: string, match: string, after: string] {
  const low = text.toLowerCase();
  for (const w of [query.trim().toLowerCase(), ...wordsOf(query)].filter(Boolean)) {
    const at = low.indexOf(w);
    if (at >= 0) return [text.slice(0, at), text.slice(at, at + w.length), text.slice(at + w.length)];
  }
  return [text, "", ""];
}
