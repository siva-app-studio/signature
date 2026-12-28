import type { ReactNode } from "react";
import type { Kind, Outcome, Step } from "../data";
import { highlight, type Scope } from "../lib";
import { haptic } from "../haptics";
import { Icon, type Glyph } from "./Icon";

export const KIND: Record<Kind, { label: string; tone: string }> = {
  expense: { label: "Expenses", tone: "tone-expense" },
  change: { label: "Changes", tone: "tone-change" },
  request: { label: "Requests", tone: "tone-request" },
};
export const OUTCOME: Record<Outcome, { label: string; tone: string }> = {
  approved: { label: "Approved", tone: "tone-ok" },
  back: { label: "Sent back", tone: "tone-warn" },
  rejected: { label: "Rejected", tone: "tone-danger" },
};

export function Tile({ icon, tone = "", round }: { icon: Glyph; tone?: string; round?: boolean }) {
  return (
    <span className={`tile ${tone} ${round ? "round" : ""}`}>
      <Icon name={icon} />
    </span>
  );
}

export function Pill({ children, tone = "tone-quiet", alert, icon }: { children: ReactNode; tone?: string; alert?: boolean; icon?: Glyph }) {
  return (
    <span className={`pill num ${tone}`}>
      {alert && <Icon name="alert" size={14} weight={2.8} />}
      {icon && <Icon name={icon} size={14} weight={2.4} />}
      {children}
    </span>
  );
}

export function Hit({ text, query }: { text: string; query: string }) {
  const [a, b, c] = highlight(text, query);
  return <>{a}{b && <mark>{b}</mark>}{c}</>;
}

const SCOPES: { scope: Scope; label: string; icon: Glyph; tone: string }[] = [
  { scope: "all", label: "All", icon: "inbox", tone: "tone-tint" },
  { scope: "expense", label: "Expenses", icon: "expense", tone: "tone-expense" },
  { scope: "change", label: "Changes", icon: "change", tone: "tone-change" },
  { scope: "request", label: "Requests", icon: "request", tone: "tone-request" },
];

/** Filter tabs scroll sideways, so more types can be added without a redesign. */
export function Filters({ value, counts, onChange, label }: { value: Scope; counts: Record<Scope, number>; onChange: (s: Scope) => void; label: string }) {
  return (
    <div className="filters" role="group" aria-label={label}>
      {SCOPES.map((s) => (
        <button key={s.scope} type="button" className={`filter ${s.tone}`} aria-pressed={value === s.scope} onClick={() => { haptic.select(); onChange(s.scope); }}>
          <Icon name={s.icon} size={20} weight={2} />
          <span>{s.label}</span>
          <span className="filter-count num">{counts[s.scope]}</span>
        </button>
      ))}
    </div>
  );
}

export function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="card facts">
      {rows.map(([k, v]) => (
        <div key={k}><dt>{k}</dt><dd className="num">{v}</dd></div>
      ))}
    </dl>
  );
}

export function Steps({ steps, outcome }: { steps: Step[]; outcome?: Outcome }) {
  return (
    <section>
      <h2 className="sec">Approval steps</h2>
      <ol className="card steps">
        {steps.map((s) => {
          const mine = s.state === "now" && outcome;
          const state = mine ? "done" : s.state;
          return (
            <li key={s.name} className={state} aria-current={state === "now" ? "step" : undefined}>
              <span className="dot">{state === "done" && <Icon name={mine && outcome !== "approved" ? outcome : "approved"} size={14} weight={3.4} />}</span>
              <div><p className="t-row">{s.name}</p><p className="t-note">{mine ? `${OUTCOME[outcome].label} just now` : s.note}</p></div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
