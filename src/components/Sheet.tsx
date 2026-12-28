import { IonModal } from "@ionic/react";
import { useEffect, useRef, type ReactNode } from "react";
import { useStore } from "../store";
import { Icon } from "./Icon";

interface Props {
  open: boolean;
  onClosed: () => void;
  /** Gets `leave`, which closes the sheet first and then runs what comes next. */
  children: (leave: (then?: () => void) => void) => ReactNode;
  closeButton?: boolean;
}

/** The floating glass sheet used for every decision. */
export function Sheet({ open, onClosed, children, closeButton = true }: Props) {
  const { say } = useStore();
  // A message from the last action would cover the buttons.
  useEffect(() => { if (open) say(null); }, [open, say]);
  const modal = useRef<HTMLIonModalElement>(null);
  const after = useRef<() => void>(undefined);
  const leave = (then?: () => void) => { after.current = then; void modal.current?.dismiss(); };
  return (
    <IonModal
      ref={modal}
      isOpen={open}
      breakpoints={[0, 1]}
      initialBreakpoint={1}
      handle
      className="sheet"
      onDidDismiss={() => { const next = after.current; after.current = undefined; onClosed(); next?.(); }}
    >
      <div className="sheet-in">
        {closeButton && <button type="button" className="round-btn sheet-close" aria-label="Close" onClick={() => leave()}><Icon name="close" size={20} weight={2.4} /></button>}
        {children(leave)}
      </div>
    </IonModal>
  );
}
