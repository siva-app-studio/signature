import { IonButtons, IonContent, IonFooter, IonHeader, IonList, IonPage, IonTitle, IonToolbar } from "@ionic/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApprovalRow } from "../components/ApprovalRow";
import { BatchSheet } from "../components/BatchSheet";
import { LockedSheet } from "../components/Locked";
import { Icon } from "../components/Icon";
import { Refresh } from "../components/Refresh";
import { Filters } from "../components/bits";
import type { Approval } from "../data";
import { haptic } from "../haptics";
import { countByScope, describeDue, groupInbox, inScope, type Scope } from "../lib";
import { useStore } from "../store";

const LEAVE_MS = 340;

export function InboxPage() {
  const { pending, parked, decide, verify, say, startReview, hideTabs, locks } = useStore();
  const [scope, setScope] = useState<Scope>("all");
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [batch, setBatch] = useState(false);
  const [locked, setLocked] = useState<Approval | null>(null);

  useEffect(() => { hideTabs(selecting); }, [selecting, hideTabs]);

  // Face ID first, then the rows collapse and leave the list.
  async function approve(ids: string[]) {
    if (!ids.length || leaving.length || !(await verify())) return;
    // Somebody may have opened one of them in the meantime.
    ids = ids.filter((id) => !locks.held[id]);
    if (!ids.length) return;
    haptic.success();
    setLeaving(ids);
    setSelecting(false);
    setTimeout(() => {
      decide(ids, "approved");
      setLeaving([]);
      setPicked([]);
      say({ text: `${ids.length} approved`, undo: ids });
    }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : LEAVE_MS);
  }

  const { ready, look, parked: waiting } = groupInbox(inScope(pending, scope), parked);
  const { held } = locks;
  const free = ready.filter((a) => !held[a.id]);
  const mine = look.filter((a) => !held[a.id]);
  const due = mine.filter((a) => a.due === "today");
  const row = (a: Approval, extra?: { slim?: boolean; note?: string }) => (
    <ApprovalRow
      key={a.id}
      item={a}
      {...extra}
      leaving={leaving.includes(a.id)}
      selecting={selecting}
      selected={picked.includes(a.id)}
      holder={held[a.id]}
      onLocked={() => { haptic.warning(); setLocked(a); }}
      onToggle={() => { haptic.select(); setPicked((p) => (p.includes(a.id) ? p.filter((x) => x !== a.id) : [...p, a.id])); }}
      onApprove={() => void approve([a.id])}
    />
  );
  const parkedNote = (a: Approval) => {
    const p = parked[a.id];
    return p?.type === "asked" ? `Asked ${a.requester.first} at ${p.time}` : `Reminder: ${p?.text.charAt(0).toLowerCase()}${p?.text.slice(1)}`;
  };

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
          {mine[0] && scope === "all" && !selecting && (
            <section className="brand">
              <h2>{mine.length} need{mine.length === 1 ? "s" : ""} a look</h2>
              <p>{due.length ? `Due today: ${describeDue(due).toLowerCase()}` : describeDue(mine)}</p>
              <Link className="leaf-btn" to={`/approval/${mine[0].id}?review`} onClick={() => startReview(mine.map((a) => a.id))}>Start review<Icon name="arrow" size={20} weight={2.2} /></Link>
            </section>
          )}
          {ready.length > 0 && (
            <section>
              <div className="sec-line">
                <div><h2>Ready to approve</h2><p className="t-note">Every check passed</p></div>
                {!selecting && free.length > 1 && <button type="button" className="batch-btn num" onClick={() => setBatch(true)}><Icon name="approved" size={18} weight={2.8} />Approve {free.length}</button>}
              </div>
              <IonList className="card rows">{ready.map((a) => row(a, { slim: true }))}</IonList>
            </section>
          )}
          {look.length > 0 && (
            <section>
              <h2 className="sec">Needs a look</h2>
              <IonList className="card rows">{look.map((a) => row(a))}</IonList>
            </section>
          )}
          {waiting.length > 0 && !selecting && (
            <section>
              <h2 className="sec">Waiting or later</h2>
              <IonList className="card rows">{waiting.map((a) => row(a, { slim: true, note: parkedNote(a) }))}</IonList>
            </section>
          )}
          {!ready.length && !look.length && !waiting.length && (
            <section className="card empty">
              <h2>{pending.length ? "Nothing of this type is waiting" : "You are all caught up"}</h2>
              <p>New approvals appear as soon as they are assigned to you.</p>
            </section>
          )}
        </div>
      </IonContent>
      {selecting && (
        <IonFooter className="bar">
          <button type="button" className="btn tinted" disabled={!picked.length} onClick={() => void approve(picked)}>{picked.length ? `Approve ${picked.length}` : "Select items to approve"}</button>
        </IonFooter>
      )}
      <LockedSheet item={locked} onClose={() => setLocked(null)} />
      <BatchSheet items={free} open={batch} onClose={() => setBatch(false)} onApprove={(ids) => void approve(ids)} />
    </IonPage>
  );
}
