import type { Check } from "../data";
import { Icon } from "./Icon";

/** What was tested and what failed, failures first. Plain rules, so the approver can see why. */
export function Checks({ checks }: { checks: Check[] }) {
  const passed = checks.filter((c) => c.ok).length;
  const sorted = [...checks].sort((a, b) => Number(a.ok) - Number(b.ok));
  return (
    <section>
      <div className="sec between"><h2>Checks</h2><span className="t-sub num">{passed === checks.length ? "All passed" : `${passed} of ${checks.length} passed`}</span></div>
      <ul className="card checks">
        {sorted.map((c) => (
          <li key={c.text} className={c.ok ? "" : "failed"}>
            <span className="check-dot"><Icon name={c.ok ? "approved" : "alert"} size={14} weight={3.2} /></span>
            <div><p className={c.ok ? "t-body" : "t-head"}><span className="sr">{c.ok ? "Passed: " : "Needs a look: "}</span>{c.text}</p>{c.note && <p className="t-note">{c.note}</p>}</div>
          </li>
        ))}
      </ul>
    </section>
  );
}
