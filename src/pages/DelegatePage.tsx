import { IonContent, IonHeader, IonPage, IonTitle, IonToggle, IonToolbar } from "@ionic/react";
import { useState } from "react";
import { KIND, Tile } from "../components/bits";
import { DELEGATES } from "../data";
import { haptic } from "../haptics";

export function DelegatePage() {
  const [away, setAway] = useState(true);
  return (
    <IonPage>
      <IonHeader><IonToolbar><IonTitle>Delegate</IonTitle></IonToolbar></IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense"><IonToolbar><IonTitle size="large">Delegate</IonTitle></IonToolbar></IonHeader>
        <div className="page">
          <p className="lead">Let someone approve while you are away</p>
          <div className="card facts away">
            <IonToggle checked={away} onIonChange={(e) => { haptic.select(); setAway(e.detail.checked); }} justify="space-between">I am away</IonToggle>
            <div><span>From</span><span className="date">Wed 30 Dec</span></div>
            <div><span>Until</span><span className="date">Mon 4 Jan</span></div>
          </div>
          <section>
            <h2 className="sec">Who approves for you</h2>
            <ul className={away ? "card lines" : "card lines off"}>
              {DELEGATES.map((d) => (
                <li key={d.kind} className="mid">
                  <Tile icon={d.kind} tone={KIND[d.kind].tone} />
                  <div className="grow"><p className="t-head">{KIND[d.kind].label}</p><p className="t-sub">{d.limit}</p></div>
                  <p className="t-body">{d.who}</p>
                </li>
              ))}
            </ul>
          </section>
          <p className="hint" role="status">
            {away ? "New approvals go to these people from 30 December. You still see every decision in Activity." : "Delegation is off. All approvals come to you."}
          </p>
        </div>
      </IonContent>
    </IonPage>
  );
}
