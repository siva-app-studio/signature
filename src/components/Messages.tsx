import { IonToast, useIonRouter } from "@ionic/react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useStore, type Message } from "../store";
import { slide } from "../transitions";

/** One toast for the whole app, so Undo survives moving to the next approval. */
export function Messages() {
  const { message, say, undo, unpark } = useStore();
  const { pathname } = useLocation();
  const router = useIonRouter();
  const [shown, setShown] = useState<Message | null>(null);

  // A new message replaces the one on screen, after any screen change has settled.
  useEffect(() => {
    setShown(null);
    if (!message) return;
    const t = setTimeout(() => setShown(message), 520);
    return () => clearTimeout(t);
  }, [message]);

  function takeBack(ids: string[]) {
    undo(ids);
    ids.forEach(unpark);
    const id = ids[0];
    if (ids.length === 1 && pathname.startsWith("/approval/") && !pathname.endsWith(`/${id}`)) {
      router.push(`/approval/${id}${location.search}`, "forward", "replace", undefined, slide("down"));
    }
  }

  function openIt(id: string) {
    if (pathname.endsWith(`/${id}`)) return;
    if (pathname.startsWith("/approval/")) router.push(`/approval/${id}`, "forward", "replace", undefined, slide("up"));
    else router.push(`/approval/${id}`);
  }

  return (
    <IonToast
      className={pathname.startsWith("/approval/") ? "toast above-bar" : "toast"}
      isOpen={!!shown}
      message={shown?.text}
      duration={5000}
      position="bottom"
      buttons={shown?.undo ? [{ text: "Undo", handler: () => takeBack(shown.undo ?? []) }] : shown?.open ? [{ text: "Open", handler: () => openIt(shown.open ?? "") }] : []}
      onDidDismiss={() => { if (shown) { setShown(null); if (message === shown) say(null); } }}
    />
  );
}
