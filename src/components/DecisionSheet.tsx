import { useEffect, useState } from "react";
import type { Approval, Outcome } from "../data";
import { nextStep } from "../lib";
import { useStore } from "../store";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { OUTCOME, Pill } from "./bits";

const NOUN = { expense: "report", change: "change", request: "request" } as const;

export type SheetMode = "approve" | "back" | "done";

interface Props {
  item: Approval;
  mode: SheetMode | null;
  outcome?: Outcome;
  /** Replaces the result text after the last approval of a review. */
  finished?: string;
  /** Another approval is waiting, so the result can offer it. */
  hasNext: boolean;
  /** Returns true when the sheet should stay and show the result. */
  onDecide: (outcome: Outcome, reason?: string, comment?: string) => boolean;
  onClose: () => void;
  onNext: () => void;
  onInbox: () => void;
}

export function DecisionSheet({ item, mode, outcome, finished, hasNext, onDecide, onClose, onNext, onInbox }: Props) {
  const { verify, face } = useStore();
  const [view, setView] = useState<SheetMode>("approve");
  const [reason, setReason] = useState(item.reasons[0]);
  const [comment, setComment] = useState("");
  const who = item.requester.first;
  const failed = item.checks.filter((c) => !c.ok);

  useEffect(() => {
    if (!mode) return;
    setView(mode);
    if (mode !== "done") { setReason(item.reasons[0]); setComment(""); }
  }, [mode, item]);

  function decide(o: Outcome, leave: (then?: () => void) => void) {
    if (onDecide(o, o === "approved" ? undefined : reason, comment)) setView("done");
    else leave();
  }

  return (
    <Sheet open={!!mode} onClosed={onClose} closeButton={view !== "done"}>
      {(leave) =>
        view === "done" && outcome ? (
          <>
            <div className="result" role="status">
              <span className="result-mark"><Icon name={finished ? "approved" : outcome} size={40} weight={2.4} className="draw" /></span>
              <h2>{finished ? "Review finished" : OUTCOME[outcome].label}</h2>
              <p>
                {finished ?? (outcome === "approved" ? `${item.what}. ${nextStep(item)} has it now.` : outcome === "back" ? `${who} has been told what to fix.` : `${who} has been told. This request is closed.`)}
              </p>
            </div>
            {hasNext && !finished && <button type="button" className="btn tinted" onClick={() => leave(onNext)}>Review next</button>}
            <button type="button" className={finished ? "btn tinted" : "btn plain"} onClick={() => leave(onInbox)}>Back to inbox</button>
          </>
        ) : (
          <>
            <header>
              <h2>{view === "back" ? `Send back to ${who}` : `Approve this ${NOUN[item.kind]}?`}</h2>
              <p>{view === "back" ? `${who} can fix it and submit again.` : `${item.what}. Next step: ${nextStep(item)}.`}</p>
            </header>
            {view === "approve" && failed.map((c) => <div key={c.text} className="card pad"><Pill tone="tone-warn" alert>{item.flag}</Pill><p className="t-body gap-top">{c.text}</p></div>)}
            {view === "back" && (
              <div className="card reasons" role="radiogroup" aria-label="Reason">
                {item.reasons.map((r) => (
                  <button key={r} type="button" role="radio" aria-checked={r === reason} onClick={() => setReason(r)}>
                    <span>{r}</span>{r === reason && <Icon name="approved" size={22} weight={2.8} className="pop" />}
                  </button>
                ))}
              </div>
            )}
            <label className="field">
              <span>{view === "back" ? `Message to ${who}` : "Comment (optional)"}</span>
              <textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={view === "back" ? "Say what needs to change" : `Visible to ${who} and later approvers`} />
            </label>
            {view === "back" ? (
              <div>
                <button type="button" className="btn tinted" onClick={() => decide("back", leave)}>Send back</button>
                <button type="button" className="btn danger" onClick={() => decide("rejected", leave)}>Reject instead</button>
              </div>
            ) : (
              <button type="button" className="btn tinted" aria-busy={face !== "idle"} onClick={async () => { if (await verify(!!item.flag)) decide("approved", leave); }}>
                <Icon name="face" size={24} weight={1.8} />Approve with Face ID
              </button>
            )}
          </>
        )
      }
    </Sheet>
  );
}
