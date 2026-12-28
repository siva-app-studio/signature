import { useEffect, useState } from "react";
import type { Approval } from "../data";
import type { Holder } from "../locks";
import { useStore } from "../store";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
/** "You" is the same person on a second phone or window. */
export const holderText = (h: Holder) => (h.name === "You" ? "Open on your other device" : `${h.name.split(" ")[0]} has this open`);
const minutes = (since: number) => {
  const m = Math.floor((Date.now() - since) / 60000);
  return m < 1 ? "less than a minute" : `${m} minute${m > 1 ? "s" : ""}`;
};

/** Says who has it and offers to tell you when it is free. Shows none of the details. */
export function LockedNotice({ item, holder, onLeave }: { item: Approval; holder?: Holder; onLeave: () => void }) {
  const { locks, say } = useStore();
  const watching = locks.watching.includes(item.id);
  return (
    <div className="locked">
      <span className="avatar big">{holder && holder.name !== "You" ? initials(holder.name) : <Icon name="lock" size={24} />}<i><Icon name="lock" size={14} weight={2.6} /></i></span>
      <h2>{holder ? holderText(holder) : "Somebody has this open"}</h2>
      <p>One person can open an approval at a time.{holder ? ` Open for ${minutes(holder.since)}.` : ""}</p>
      {watching ? (
        <p className="watching" role="status"><Icon name="clock" size={20} />We will tell you when it is free</p>
      ) : (
        <button type="button" className="btn tinted" onClick={() => { locks.watch(item.id); say(null); }}>Tell me when it is free</button>
      )}
      <button type="button" className="btn plain" onClick={onLeave}>Back to inbox</button>
    </div>
  );
}

export function LockedSheet({ item, onClose }: { item: Approval | null; onClose: () => void }) {
  const { locks } = useStore();
  const [last, setLast] = useState<{ item: Approval; holder?: Holder } | null>(null);
  const holder = item ? locks.held[item.id] : undefined;
  // Keeps the text in place while the sheet closes or the lock ends.
  useEffect(() => { if (item) setLast((l) => ({ item, holder: holder ?? (l?.item.id === item.id ? l.holder : undefined) })); }, [item, holder]);
  return (
    <Sheet open={!!item} onClosed={onClose} closeButton={false}>
      {(leave) => last && (<><p className="locked-title t-sub">{last.item.short}</p><LockedNotice item={last.item} holder={last.holder} onLeave={() => leave()} /></>)}
    </Sheet>
  );
}
