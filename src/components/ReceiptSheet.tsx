import { useEffect, useState } from "react";
import { rupees, type Expense } from "../data";
import { Icon } from "./Icon";
import { Pill } from "./bits";
import { Sheet } from "./Sheet";

/** The receipt behind an expense line, with the next one a tap away. */
export function ReceiptSheet({ lines, at, onClose }: { lines: Expense["lines"]; at: number | null; onClose: () => void }) {
  const [now, setNow] = useState(0);
  useEffect(() => { if (at !== null) setNow(at); }, [at]);
  const line = lines[now];
  return (
    <Sheet open={at !== null} onClosed={onClose}>
      {() => line && (
        <>
          <header><h2>{line.name}</h2><p className="num">Receipt {now + 1} of {lines.length}</p></header>
          <div className="receipt" key={now}>
            <p className="t-head">{line.receipt.from}</p>
            <dl className="num">
              {line.receipt.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{rupees(v)}</dd></div>)}
              <div className="sum"><dt>Total</dt><dd>{rupees(line.amount)}</dd></div>
            </dl>
            {line.receipt.note && <p className="t-note">{line.receipt.note}</p>}
          </div>
          <div className="between">
            {line.over ? <Pill tone="tone-warn" alert>Over the limit</Pill> : <Pill tone="tone-ok">Matches the claim</Pill>}
            <div className="pair filled">
              <button type="button" aria-label="Previous receipt" disabled={now === 0} onClick={() => setNow(now - 1)}><Icon name="chevronBack" weight={2.2} /></button>
              <button type="button" aria-label="Next receipt" disabled={now === lines.length - 1} onClick={() => setNow(now + 1)}><Icon name="chevronNext" weight={2.2} /></button>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
}
