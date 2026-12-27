import { IonRefresher, type RefresherCustomEvent } from "@ionic/react";
import { useRef, useState } from "react";
import { haptic } from "../haptics";
import { Mark } from "./Mark";

/** Pull to refresh: the mark's line follows the finger, runs while loading, then fills. */
export function Refresh() {
  const ref = useRef<HTMLIonRefresherElement>(null);
  const armed = useRef(false);
  const [phase, setPhase] = useState<"" | "loading" | "done">("");

  async function pull() {
    const p = Math.min(1, (await ref.current?.getProgress()) ?? 0);
    ref.current?.style.setProperty("--p", String(p));
    if (p >= 1 && !armed.current) haptic.light();
    armed.current = p >= 1;
  }
  function load(e: RefresherCustomEvent) {
    setPhase("loading");
    // Sample data has nothing new to fetch, so this stands in for the network.
    setTimeout(() => {
      setPhase("done");
      setTimeout(() => {
        void e.detail.complete();
        setTimeout(() => {
          setPhase("");
          armed.current = false;
          ref.current?.style.setProperty("--p", "0");
        }, 320);
      }, 560);
    }, 1500);
  }
  return (
    <IonRefresher ref={ref} slot="fixed" pullFactor={0.5} pullMin={64} pullMax={150} onIonPull={() => void pull()} onIonRefresh={load} className={`refresh ${phase}`}>
      <Mark size={36} />
      <span className="sr" role="status">{phase === "loading" ? "Refreshing" : phase === "done" ? "Up to date" : ""}</span>
    </IonRefresher>
  );
}
