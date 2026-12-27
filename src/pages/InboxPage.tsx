import { IonButtons, IonContent, IonFooter, IonHeader, IonList, IonPage, IonTitle, IonToast, IonToolbar } from "@ionic/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApprovalRow } from "../components/ApprovalRow";
import { Icon } from "../components/Icon";
import { Refresh } from "../components/Refresh";
import { Filters } from "../components/bits";
import { haptic } from "../haptics";
import { countByScope, describeDue, inScope, type Scope } from "../lib";
import { useStore } from "../store";

const LEAVE_MS = 340;

export function InboxPage() {
  const { pending, decide, undo, hideTabs } = useStore();
  const [scope, setScope] = useState<Scope>("all");
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [last, setLast] = useState<string[]>([]);

  useEffect(() => { hideTabs(selecting); }, [selecting, hideTabs]);

  // The row collapses first, then leaves the list.
  function approve(ids: string[]) {
    if (!ids.length || leaving.length) return;
    haptic.medium();
    setLeaving(ids);
    setSelecting(false);
    setTimeout(() => {
      decide(ids, "approved");
      setLeaving([]);
      setPicked([]);
      setLast(ids);
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : LEAVE_MS);
  }

  const shown = inScope(pending, scope);
  const due = pending.filter((a) => a.due === "today");
  const groups = [
    { name: "Due today", items: shown.filter((a) => a.due === "today") },
    { name: "This week", items: shown.filter((a) => a.due === "week") },
  ].filter((g) => g.items.length);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Approvals</IonTitle>
          <IonButtons slot="end">
            <button type="button" className="glass text-btn" onClick={() => { setSelecting(!selecting); setPicked([]); }}>{selecting ? "Cancel" : "Select"}</button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <Refresh />
        <IonHeader collapse="condense">
          <IonToolbar><IonTitle size="large">Approvals</IonTitle></IonToolbar>
        </IonHeader>
        <div className="page">
          <Filters value={scope} counts={countByScope(pending)} onChange={setScope} label="Filter by type" />
          {due[0] && scope === "all" && !selecting && (
            <section className="brand">
              <h2>{due.length} due today</h2>
              <p>{describeDue(due)}</p>
              <Link className="leaf-btn" to={`/approval/${due[0].id}`}>Start review<Icon name="arrow" size={20} weight={2.2} /></Link>
            </section>
          )}
          {groups.map((g) => (
            <section key={g.name}>
              <h2 className="sec">{g.name}</h2>
              <IonList className="card rows">
                {g.items.map((a) => (
                  <ApprovalRow
                    key={a.id}
                    item={a}
                    leaving={leaving.includes(a.id)}
                    selecting={selecting}
                    selected={picked.includes(a.id)}
                    onToggle={() => { haptic.select(); setPicked((p) => (p.includes(a.id) ? p.filter((x) => x !== a.id) : [...p, a.id])); }}
                    onApprove={() => approve([a.id])}
                  />
                ))}
              </IonList>
            </section>
          ))}
          {!groups.length && (
            <section className="card empty">
              <h2>{pending.length ? "Nothing of this type is waiting" : "You are all caught up"}</h2>
              <p>New approvals appear as soon as they are assigned to you.</p>
            </section>
          )}
        </div>
      </IonContent>
      {selecting && (
        <IonFooter className="bar">
          <button type="button" className="btn tinted" disabled={!picked.length} onClick={() => approve(picked)}>{picked.length ? `Approve ${picked.length}` : "Select items to approve"}</button>
        </IonFooter>
      )}
      <IonToast
        className="toast"
        isOpen={last.length > 0}
        message={`${last.length} approved`}
        duration={5000}
        position="bottom"
        positionAnchor="tabs"
        buttons={[{ text: "Undo", handler: () => undo(last) }]}
        onDidDismiss={() => setLast([])}
      />
    </IonPage>
  );
}
