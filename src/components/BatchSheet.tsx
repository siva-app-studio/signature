import { useEffect, useState } from "react";
import type { Approval } from "../data";
import { haptic } from "../haptics";
import { batchTotal } from "../lib";
import { useStore } from "../store";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

interface Props {
  items: Approval[];
  open: boolean;
  onClose: () => void;
  onApprove: (ids: string[]) => void;
}

/** Approves every ready item at once. Each one is listed and can be left out, so nothing is approved unseen. */
export function BatchSheet({ items, open, onClose, onApprove }: Props) {
  const { verify, face } = useStore();
  const [left, setLeft] = useState<string[]>([]);
  useEffect(() => { if (open) setLeft([]); }, [open]);
  const chosen = items.filter((a) => !left.includes(a.id));
  return (
    <Sheet open={open} onClosed={onClose}>
      {(leave) => (
        <>
          <header><h2>Approve {items.length} together?</h2><p className="num">{chosen.length ? `${batchTotal(chosen)} in total. ` : ""}All passed every check. Tap one to leave it out.</p></header>
          <ul className="card batch">
            {items.map((a) => {
              const on = !left.includes(a.id);
              return (
                <li key={a.id}>
                  <button type="button" className="pick" aria-pressed={on} onClick={() => { haptic.select(); setLeft((l) => (on ? [...l, a.id] : l.filter((x) => x !== a.id))); }}>
                    <span className="check">{on && <Icon name="approved" size={18} weight={3.2} />}</span>
                    <span className="grow"><span className="t-row one">{a.short}</span><span className="t-note one">{a.requester.name}</span></span>
                    <span className="value num">{a.value}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" className="btn tinted" disabled={!chosen.length} aria-busy={face !== "idle"} onClick={async () => { if (await verify()) leave(() => onApprove(chosen.map((a) => a.id))); }}>
            {chosen.length ? <><Icon name="face" size={24} weight={1.8} /><span className="num">Approve {chosen.length} with Face ID</span></> : "Choose at least one"}
          </button>
        </>
      )}
    </Sheet>
  );
}
