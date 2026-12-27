import { IonButtons, IonContent, IonFooter, IonHeader, IonPage, IonToolbar, useIonRouter } from "@ionic/react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { DecisionSheet } from "../components/DecisionSheet";
import { ChangeDetail, ExpenseDetail, RequestDetail } from "../components/Details";
import { Icon } from "../components/Icon";
import { KIND, OUTCOME, Pill, Steps } from "../components/bits";
import { APPROVALS, type Approval } from "../data";
import { neighbours, reviewNext } from "../lib";
import { useStore } from "../store";
import { slide } from "../transitions";

export function ApprovalPage() {
  const { id = "" } = useParams();
  const { pending, decisions, decide } = useStore();
  const router = useIonRouter();
  const [mode, setMode] = useState<"approve" | "back" | null>(null);
  const item = APPROVALS.find((a) => a.id === id);

  const toInbox = () => router.push("/tabs/inbox", "back", "pop");
  const back = () => (router.canGoBack() ? router.goBack() : toInbox());
  const open = (a: Approval | undefined, direction: "up" | "down") => {
    if (a) router.push(`/approval/${a.id}`, "forward", "replace", undefined, slide(direction));
  };
  const { previous, next } = neighbours(id, pending);
  const outcome = decisions[id]?.outcome;

  return (
    <IonPage className="approval">
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <button type="button" className="glass round-btn" aria-label="Back" onClick={back}><Icon name="chevronBack" weight={2.2} /></button>
          </IonButtons>
          <IonButtons slot="end">
            <div className="glass pair">
              <button type="button" aria-label="Previous approval" disabled={!previous} onClick={() => open(previous, "down")}><Icon name="up" weight={2.2} /></button>
              <button type="button" aria-label="Next approval" disabled={!next} onClick={() => open(next, "up")}><Icon name="down" weight={2.2} /></button>
            </div>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        {item ? (
          <article className={`page detail ${KIND[item.kind].tone}`}>
            <header className="brand">
              <p className="ref num">{item.reference}</p>
              {item.kind !== "change" && <p className="amount num">{item.value}</p>}
              <h1 className={item.kind === "change" ? "big" : ""}>{item.short}</h1>
              <p>{item.requester.name}, {item.requester.team}</p>
              {outcome && <Pill tone={`${OUTCOME[outcome].tone} solid`}>{OUTCOME[outcome].label}</Pill>}
            </header>
            {item.kind === "expense" && <ExpenseDetail item={item} />}
            {item.kind === "change" && <ChangeDetail item={item} />}
            {item.kind === "request" && <RequestDetail item={item} />}
            <Steps steps={item.steps} outcome={outcome} />
          </article>
        ) : (
          <div className="page"><section className="card empty"><h2>This approval was not found</h2><p>It may have been withdrawn.</p><button type="button" className="btn plain" onClick={toInbox}>Back to inbox</button></section></div>
        )}
      </IonContent>
      {item && !outcome && (
        <IonFooter className="bar">
          <button type="button" className="btn glass" onClick={() => setMode("back")}>Send back</button>
          <button type="button" className="btn tinted wide" onClick={() => setMode("approve")}>Approve</button>
        </IonFooter>
      )}
      {item && (
        <DecisionSheet
          item={item}
          mode={mode}
          hasNext={!!reviewNext(id, decisions)}
          onDecide={(o, reason) => decide([id], o, reason)}
          onClose={() => setMode(null)}
          onNext={() => open(reviewNext(id, decisions), "up")}
          onInbox={toInbox}
        />
      )}
    </IonPage>
  );
}
