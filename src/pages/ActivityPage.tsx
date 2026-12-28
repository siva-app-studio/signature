import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from "@ionic/react";
import { Refresh } from "../components/Refresh";
import { OUTCOME, Tile } from "../components/bits";
import { byDay } from "../lib";
import { useStore } from "../store";

export function ActivityPage() {
  const { history } = useStore();
  return (
    <IonPage>
      <IonHeader><IonToolbar><IonTitle>Activity</IonTitle></IonToolbar></IonHeader>
      <IonContent fullscreen>
        <Refresh />
        <IonHeader collapse="condense"><IonToolbar><IonTitle size="large">Activity</IonTitle></IonToolbar></IonHeader>
        <div className="page">
          <p className="lead">Your decisions and what happened next</p>
          {byDay(history).map(([day, items]) => (
            <section key={day}>
              <h2 className="sec">{day}</h2>
              <ul className="card lines">
                {items.map((d) => (
                  <li key={d.id}>
                    <Tile icon={d.outcome} tone={OUTCOME[d.outcome].tone} round />
                    <div className="grow"><p className="t-head">{d.title}</p><p className="t-sub">{d.note}</p>{d.comment && <p className="t-note">You wrote: {d.comment}</p>}</div>
                    <p className="t-sub num">{d.time}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </IonContent>
    </IonPage>
  );
}
