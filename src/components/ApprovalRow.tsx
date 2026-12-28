import { IonItem, IonItemOption, IonItemOptions, IonItemSliding } from "@ionic/react";
import type { Approval } from "../data";
import { Icon } from "./Icon";
import type { Holder } from "../locks";
import { holderText } from "./Locked";
import { KIND, Pill, Tile } from "./bits";

interface Props {
  item: Approval;
  leaving: boolean;
  selecting: boolean;
  selected: boolean;
  onToggle: () => void;
  onApprove: () => void;
  /** Somebody else has it open, so it cannot be opened or decided here. */
  holder?: Holder;
  onLocked: () => void;
  /** One line shorter, for the ready group and parked items. */
  slim?: boolean;
  note?: string;
}

export function ApprovalRow({ item, leaving, selecting, selected, onToggle, onApprove, holder, onLocked, slim, note }: Props) {
  const href = `/approval/${item.id}`;
  if (selecting) {
    return (
      <li>
        <button type="button" className="pick" aria-pressed={selected} disabled={!!item.flag || !!holder} onClick={onToggle}>
          <span className="check">{selected && <Icon name="approved" size={18} weight={3.2} />}</span>
          <span><span className="t-head">{item.title}</span><span className="t-sub">{holder ? holderText(holder) : item.flag ? `Open to review: ${item.flag}` : `${item.requester.name}, ${item.value}`}</span></span>
        </button>
      </li>
    );
  }
  return (
    <li className={leaving ? "leave" : ""}>
      <div className="leave-clip">
        <IonItemSliding disabled={!!holder}>
          <IonItem button detail={!holder} routerLink={holder ? undefined : href} onClick={holder ? onLocked : undefined} lines="none" className={holder ? "row held" : "row"}>
            {slim ? (
              <div className="row-in slim">
                <Tile icon={item.kind} tone={KIND[item.kind].tone} />
                <div className="grow"><p className="t-row one">{item.short}</p><p className="t-note one">{holder ? <span className="held-note"><Icon name="lock" size={14} weight={2.4} />{holderText(holder)}</span> : note ?? `${item.requester.name}, ${item.requester.team}`}</p></div>
                <p className="value num">{item.value}</p>
              </div>
            ) : <div className="row-in">
              <Tile icon={item.kind} tone={KIND[item.kind].tone} />
              <div className="row-text">
                <p className="t-head two">{item.title}</p>
                <p className="t-sub two">{item.summary}</p>
                <div className="chips">
                  {holder && <Pill tone="tone-tint" icon="lock">{holderText(holder)}</Pill>}
                  {item.flag && <Pill tone="tone-warn" alert>{item.flag}</Pill>}
                  <Pill tone={item.due === "today" ? "tone-danger" : "tone-quiet"}>{item.dueText}</Pill>
                  {item.chips.map((c) => <Pill key={c}>{c}</Pill>)}
                </div>
              </div>
              <span className="avatar" aria-hidden="true">{item.requester.initials}</span>
              <div className="who"><p className="t-sub strong">{item.requester.name}</p><p className="t-foot">{item.requester.team}</p></div>
              <p className="value num">{item.value}</p>
            </div>}
          </IonItem>
          {/* A flagged approval has to be opened first, so it offers no quick approve. */}
          <IonItemOptions side="end" onIonSwipe={() => !item.flag && onApprove()}>
            <IonItemOption routerLink={href} aria-label="Open to send back" className="opt-back"><Icon name={item.flag ? "flag" : "back"} size={24} /></IonItemOption>
            {!item.flag && <IonItemOption expandable aria-label="Approve" className="opt-ok" onClick={onApprove}><Icon name="approved" size={26} weight={2.4} /></IonItemOption>}
          </IonItemOptions>
        </IonItemSliding>
      </div>
    </li>
  );
}
