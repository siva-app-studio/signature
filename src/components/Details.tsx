import { useId, useState } from "react";
import { rupees, type Change, type Expense, type ServiceRequest } from "../data";
import { haptic } from "../haptics";
import { Icon } from "./Icon";
import { ReceiptSheet } from "./ReceiptSheet";
import { Facts, Tile } from "./bits";

export function ExpenseDetail({ item }: { item: Expense }) {
  const [receipt, setReceipt] = useState<number | null>(null);
  return (
    <>
      <section>
        <h2 className="sec">{item.lines.length} expenses</h2>
        <ul className="card lines links">
          {item.lines.map((l, i) => (
            <li key={l.name}>
              <button type="button" aria-label={`${l.name}, ${rupees(l.amount)}, open receipt`} onClick={() => { haptic.select(); setReceipt(i); }}>
              <Tile icon={l.icon} tone="tone-expense" />
              <div className="grow"><p className="t-head">{l.name}</p><p className="t-note">{l.note}</p></div>
              <p className={l.over ? "money num over" : "money num"}>{rupees(l.amount)}</p>
              <Icon name="chevronNext" size={16} weight={2.4} />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <Facts rows={item.facts} />
      <ReceiptSheet lines={item.lines} at={receipt} onClose={() => setReceipt(null)} />
    </>
  );
}

export function ChangeDetail({ item }: { item: Change }) {
  const { risk, schedule: s } = item;
  const start = s.hours[0] ?? 0;
  const place = (from: number, to: number) => ({ left: `${((from - start) / s.hours.length) * 100}%`, width: `${((to - from) / s.hours.length) * 100}%` });
  const narrow = s.to - s.from < 0.5;
  return (
    <>
      <section className="card pad">
        <div className="between"><h2 className="t-head">{risk.label}</h2><p className="t-sub">Level {risk.level} of 4</p></div>
        <div className="meter" role="img" aria-label={`Risk level ${risk.level} of 4`}>{[1, 2, 3, 4].map((n) => <span key={n} className={n <= risk.level ? "on" : ""} />)}</div>
        <p className="t-body">{risk.note}</p>
      </section>
      <section className="card pad">
        <h2 className="t-head">{s.title}</h2>
        <div className={s.clash ? "timeline two-lanes" : "timeline"} aria-hidden="true">
          {s.clash && <span className="overlap" style={place(Math.max(s.from, s.clash.from), Math.min(s.to, s.clash.to))} />}
          <span className={narrow ? "slot mine narrow" : "slot mine"} style={place(s.from, s.to)}><span>This change</span></span>
          {s.clash && <span className="slot theirs" style={place(s.clash.from, s.clash.to)}><span>{s.clash.name}</span></span>}
          <span className="hours num">{s.hours.map((h) => <span key={h}>{String(h).padStart(2, "0")}:00</span>)}</span>
        </div>
      </section>
      <section className="card plans">{item.plans.map((p) => <Plan key={p.name} {...p} />)}</section>
    </>
  );
}

function Plan({ name, text }: { name: string; text: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="plan">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => { haptic.select(); setOpen(!open); }}><span>{name}</span><Icon name="down" size={20} weight={2.2} /></button>
      <div id={id} className="plan-body" inert={!open}><div><p>{text}</p></div></div>
    </div>
  );
}

export function RequestDetail({ item }: { item: ServiceRequest }) {
  return (
    <>
      <section className="card pad">
        <div className="person"><span className="avatar big" aria-hidden="true">{item.person.initials}</span><div><p className="t-head">{item.person.title}</p><p className="t-sub">{item.person.note}</p></div></div>
        <p className="t-body gap-top">{item.why}</p>
      </section>
      <section>
        <h2 className="sec">{item.items.some((i) => i.amount) ? `${item.items.length} items` : "What they get"}</h2>
        <ul className="card lines">
          {item.items.map((i) => (
            <li key={i.name}>
              <div className="grow"><p className="t-head">{i.name}</p><p className="t-note">{i.note}</p></div>
              {i.amount !== undefined && <p className="money num">{rupees(i.amount)}</p>}
            </li>
          ))}
        </ul>
      </section>
      <Facts rows={item.facts} />
    </>
  );
}
