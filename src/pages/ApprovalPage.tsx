import { IonButtons, IonContent, IonFooter, IonHeader, IonPage, IonTitle, IonToolbar, useIonRouter } from "@ionic/react";
import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { Checks } from "../components/Checks";
import { DecisionSheet, type SheetMode } from "../components/DecisionSheet";
import { ChangeDetail, ExpenseDetail, RequestDetail } from "../components/Details";
import { LockedNotice } from "../components/Locked";
import { Icon } from "../components/Icon";
import { MoreSheet } from "../components/MoreSheet";
import { KIND, OUTCOME, Pill, Steps } from "../components/bits";
import { APPROVALS, type Approval, type Outcome } from "../data";
import { haptic } from "../haptics";
import { duration, isReady, neighbours, nextInReview, reviewNext, type Parked } from "../lib";
import { useStore } from "../store";
import { slide } from "../transitions";
import { useHold } from "../useLocks";

export function ApprovalPage() {
  const { id = "" } = useParams();
  const { search } = useLocation();
  const { pending, decisions, parked, decide, park, unpark, verify, say, review, locks } = useStore();
  const router = useIonRouter();
  const [mode, setMode] = useState<SheetMode | null>(null);
  const [more, setMore] = useState(false);
  const [finished, setFinished] = useState<string>();
  // Fixed when the page opens, so the header does not change while the page slides away.
  const [reviewing] = useState(() => new URLSearchParams(search).has("review") && review.ids.includes(id));
  const item = APPROVALS.find((a) => a.id === id);
  // One person at a time: this page holds the approval while it is open. Decided ones are a record anyone can read.
  const access = useHold(locks, id, !!item && !decisions[id]);
  const skip = { ...parked, ...locks.held };

  const toInbox = () => router.push("/tabs/inbox", "back", "pop");
  const back = () => (router.canGoBack() ? router.goBack() : toInbox());
  const open = (to: string | undefined, direction: "up" | "down") => {
    if (to) router.push(`/approval/${to}${reviewing ? "?review" : ""}`, "forward", "replace", undefined, slide(direction));
  };
  const { previous, next } = neighbours(id, pending.filter((a) => a.id === id || (!locks.held[a.id] && (!reviewing || review.ids.includes(a.id)))));
  const outcome = decisions[id]?.outcome;
  const waiting = parked[id];
  const at = review.ids.indexOf(id);

  /** In a review the next approval slides in by itself. Returns false when that happened. */
  function advance(message: string): boolean {
    if (!reviewing) return true;
    const to = nextInReview(review.ids, id, decisions, skip);
    if (to) {
      say({ text: message, undo: [id] });
      setTimeout(() => open(to, "up"), mode ? 280 : 0);
      return false;
    }
    setFinished(`${review.ids.length} looked at in ${duration(Date.now() - review.started)}.`);
    return true;
  }

  function onDecide(o: Outcome, reason?: string, comment?: string): boolean {
    if (o === "approved") haptic.success();
    else haptic.warning();
    decide([id], o, reason, comment);
    return advance(`${item?.short}: ${OUTCOME[o].label.toLowerCase()}`);
  }

  // A ready approval needs one tap. One with a failed check opens the sheet, which repeats what failed.
  async function approve(a: Approval) {
    if (!isReady(a)) return setMode("approve");
    if ((await verify()) && onDecide("approved")) setMode("done");
  }

  function onPark(type: Parked["type"], text: string) {
    haptic.select();
    park(id, type, text);
    const message = type === "asked" ? `Question sent to ${item?.requester.first}` : `Reminder set: ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
    if (!reviewing) return say({ text: message, undo: [id] });
    const to = nextInReview(review.ids, id, decisions, skip);
    say({ text: message, undo: [id] });
    if (to) open(to, "up");
    else toInbox();
  }

  return (
    <IonPage className="approval">
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <button type="button" className="glass round-btn" aria-label="Back" onClick={back}><Icon name="chevronBack" weight={2.2} /></button>
          </IonButtons>
          {reviewing && (
            <IonTitle className="progress">
              <span className="num">{at + 1} of {review.ids.length}</span>
              <span className="progress-bar" aria-hidden="true">{review.ids.map((x) => <i key={x} className={x === id ? "now" : decisions[x] || parked[x] ? "done" : ""} />)}</span>
            </IonTitle>
          )}
          <IonButtons slot="end">
            <div className="glass pair">
              <button type="button" aria-label="Previous approval" disabled={!previous} onClick={() => open(previous?.id, "down")}><Icon name="up" weight={2.2} /></button>
              <button type="button" aria-label="Next approval" disabled={!next} onClick={() => open(next?.id, "up")}><Icon name="down" weight={2.2} /></button>
            </div>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {item && access.state === "locked" ? (
          <div className="page"><section className="card pad"><p className="locked-title t-sub">{item.short}</p><LockedNotice item={item} holder={locks.held[id]} onLeave={toInbox} /></section></div>
        ) : item && access.state === "idle" ? (
          <div className="page"><section className="card empty"><Icon name="clock" size={36} /><h2>Still reviewing?</h2><p>You were away for 5 minutes, so others can open this approval again.</p><button type="button" className="btn tinted" onClick={access.resume}>Keep reviewing</button><button type="button" className="btn plain" onClick={toInbox}>Back to inbox</button></section></div>
        ) : item ? (
          <article className={`page detail ${KIND[item.kind].tone}`}>
            <header className="brand">
              <p className="ref num">{item.reference}</p>
              {item.kind !== "change" && <p className="amount num">{item.value}</p>}
              <h1 className={item.kind === "change" ? "big" : ""}>{item.short}</h1>
              <p>{item.requester.name}, {item.requester.team}</p>
              <Pill tone={`${outcome ? OUTCOME[outcome].tone : ""} solid`}>{outcome ? OUTCOME[outcome].label : item.dueText}</Pill>
              {!outcome && <p className="only-you"><Icon name="lock" size={16} weight={2.2} />Only you can open this right now</p>}
            </header>
            {waiting && !outcome && (
              <section className="card pad parked">
                <Icon name={waiting.type === "asked" ? "ask" : "clock"} size={24} />
                <div className="grow"><p className="t-head">{waiting.type === "asked" ? `You asked ${item.requester.first} at ${waiting.time}` : "Reminder set"}</p><p className="t-sub">{waiting.text}</p></div>
                <button type="button" className="link" onClick={() => unpark(id)}>{waiting.type === "asked" ? "Withdraw" : "Remove"}</button>
              </section>
            )}
            <Checks checks={item.checks} />
            {item.kind === "expense" && <ExpenseDetail item={item} />}
            {item.kind === "change" && <ChangeDetail item={item} />}
            {item.kind === "request" && <RequestDetail item={item} />}
            <Steps steps={item.steps} outcome={outcome} />
          </article>
        ) : (
          <div className="page"><section className="card empty"><h2>This approval was not found</h2><p>It may have been withdrawn.</p><button type="button" className="btn plain" onClick={toInbox}>Back to inbox</button></section></div>
        )}
      </IonContent>
      {item && !outcome && access.state === "open" && (
        <IonFooter className="bar">
          <button type="button" className="btn glass more" aria-label="More choices" onClick={() => setMore(true)}><Icon name="more" size={26} weight={3.4} /></button>
          <button type="button" className="btn glass" onClick={() => setMode("back")}>Send back</button>
          <button type="button" className="btn tinted wide" onClick={() => void approve(item)}>Approve</button>
        </IonFooter>
      )}
      {item && (
        <>
          <MoreSheet item={item} open={more} onClose={() => setMore(false)} onPark={onPark} onComment={() => setMode("approve")} />
          <DecisionSheet
            item={item}
            mode={mode}
            outcome={outcome}
            finished={finished}
            hasNext={!!reviewNext(id, decisions, skip)}
            onDecide={onDecide}
            onClose={() => setMode(null)}
            onNext={() => open(reviewNext(id, decisions, skip)?.id, "up")}
            onInbox={toInbox}
          />
        </>
      )}
    </IonPage>
  );
}
