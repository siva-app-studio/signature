import { IonModal } from "@ionic/react";
import { useEffect, useRef, useState } from "react";
import type { Approval, Outcome } from "../data";
import { haptic } from "../haptics";
import { nextStep } from "../lib";
import { Icon } from "./Icon";
import { OUTCOME } from "./bits";

const NOUN = { expense: "report", change: "change", request: "request" } as const;

interface Props {
  item: Approval;
  mode: "approve" | "back" | null;
  /** Set when another approval is waiting, so the result can offer it. */
  hasNext: boolean;
  onDecide: (outcome: Outcome, reason?: string) => void;
  onClose: () => void;
  onNext: () => void;
  onInbox: () => void;
}

export function DecisionSheet({ item, mode, hasNext, onDecide, onClose, onNext, onInbox }: Props) {
  const modal = useRef<HTMLIonModalElement>(null);
  const [view, setView] = useState<"approve" | "back">("approve");
  const [done, setDone] = useState<Outcome | null>(null);
  const [reason, setReason] = useState(item.reasons[0]);
  const [checking, setChecking] = useState(false);
  const after = useRef<() => void>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const who = item.requester.first;

  useEffect(() => {
    if (!mode) return;
    setView(mode);
    setDone(null);
    setReason(item.reasons[0]);
    setChecking(false);
  }, [mode, item]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function decide(outcome: Outcome) {
    if (outcome === "approved") haptic.success();
    else haptic.warning();
    onDecide(outcome, outcome === "approved" ? undefined : reason);
    setDone(outcome);
  }

  function faceId() {
    if (checking) return;
    setChecking(true);
    // Stands in for the system Face ID prompt. A real build calls a biometric plugin here.
    timer.current = setTimeout(() => { setChecking(false); decide("approved"); }, 1000);
  }
  // The sheet leaves first, then the screen moves.
  function leave(then: () => void) { after.current = then; void modal.current?.dismiss(); }

  return (
    <IonModal
      ref={modal}
      isOpen={!!mode}
      breakpoints={[0, 1]}
      initialBreakpoint={1}
      handle
      className="sheet"
      onWillDismiss={() => clearTimeout(timer.current)}
      onDidDismiss={() => { onClose(); after.current?.(); after.current = undefined; }}
    >
      <div className="sheet-in">
        {done ? (
          <>
            <div className="result" role="status">
              <span className="result-mark"><Icon name={done} size={40} weight={2.4} className="draw" /></span>
              <h2>{OUTCOME[done].label}</h2>
              <p>
                {done === "approved" ? `${item.what}. ${nextStep(item)} has it now.` : done === "back" ? `${who} has been told what to fix.` : `${who} has been told. This request is closed.`}
              </p>
            </div>
            {hasNext ? <button type="button" className="btn tinted" onClick={() => leave(onNext)}>Review next</button> : null}
            <button type="button" className="btn plain" onClick={() => leave(onInbox)}>Back to inbox</button>
          </>
        ) : (
          <>
            <header>
              <h2>{view === "back" ? `Send back to ${who}` : `Approve this ${NOUN[item.kind]}?`}</h2>
              <p>{view === "back" ? `${who} can fix it and submit again.` : `${item.what}. Next step: ${nextStep(item)}.`}</p>
            </header>
            <button type="button" className="round-btn sheet-close" aria-label="Close" onClick={() => leave(() => undefined)}><Icon name="close" size={20} weight={2.4} /></button>
            {view === "back" && (
              <div className="card reasons" role="radiogroup" aria-label="Reason">
                {item.reasons.map((r) => (
                  <button key={r} type="button" role="radio" aria-checked={r === reason} onClick={() => { haptic.select(); setReason(r); }}>
                    <span>{r}</span>{r === reason && <Icon name="approved" size={22} weight={2.8} className="pop" />}
                  </button>
                ))}
              </div>
            )}
            <label className="field">
              <span>{view === "back" ? `Message to ${who}` : "Comment (optional)"}</span>
              <textarea rows={2} placeholder={view === "back" ? "Say what needs to change" : `Visible to ${who} and later approvers`} />
            </label>
            {view === "back" ? (
              <div>
                <button type="button" className="btn tinted" onClick={() => decide("back")}>Send back</button>
                <button type="button" className="btn danger" onClick={() => decide("rejected")}>Reject instead</button>
              </div>
            ) : (
              <button type="button" className="btn tinted" aria-busy={checking} onClick={faceId}>
                <Icon name="face" size={24} weight={1.8} className={checking ? "scan" : ""} />{checking ? "Checking Face ID" : "Approve with Face ID"}
              </button>
            )}
          </>
        )}
      </div>
    </IonModal>
  );
}
