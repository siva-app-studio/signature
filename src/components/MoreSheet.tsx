import { useEffect, useState } from "react";
import { QUESTIONS, type Approval } from "../data";
import { haptic } from "../haptics";
import { remindersFor, type Parked } from "../lib";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";

interface Props {
  item: Approval;
  open: boolean;
  onClose: () => void;
  onPark: (type: Parked["type"], text: string) => void;
  onComment: () => void;
}

/** The ways to deal with an approval without deciding it: ask, or put it off. */
export function MoreSheet({ item, open, onClose, onPark, onComment }: Props) {
  const [view, setView] = useState<"menu" | "ask" | "later">("menu");
  const [question, setQuestion] = useState("");
  const who = item.requester.first;
  useEffect(() => { if (open) { setView("menu"); setQuestion(""); } }, [open]);

  return (
    <Sheet open={open} onClosed={onClose}>
      {(leave) => (
        <>
          {view === "menu" && (
            <>
              <header><h2>Not ready to decide?</h2></header>
              <div className="card menu">
                <button type="button" onClick={() => { haptic.select(); setView("ask"); }}><Icon name="ask" size={24} /><span><b>Ask {who} a question</b><small>It stays with you while you wait</small></span></button>
                <button type="button" onClick={() => { haptic.select(); setView("later"); }}><Icon name="clock" size={24} /><span><b>Remind me later</b><small>{item.dueText}</small></span></button>
                <button type="button" onClick={() => leave(onComment)}><Icon name="comment" size={24} /><span><b>Approve with a comment</b><small>Visible to {who} and later approvers</small></span></button>
              </div>
            </>
          )}
          {view === "ask" && (
            <>
              <header><h2>Ask {who}</h2><p>{who} can answer without submitting again.</p></header>
              <div className="card reasons">
                {QUESTIONS[item.kind].map((q) => <button key={q} type="button" aria-pressed={q === question} onClick={() => { haptic.select(); setQuestion(q); }}><span>{q}</span>{q === question && <Icon name="approved" size={22} weight={2.8} className="pop" />}</button>)}
              </div>
              <label className="field"><span>Your question</span><textarea rows={2} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Pick one above or write your own" /></label>
              <button type="button" className="btn tinted" disabled={!question.trim()} onClick={() => leave(() => onPark("asked", question.trim()))}>Send question</button>
            </>
          )}
          {view === "later" && (
            <>
              <header><h2>Remind me later</h2><p>{item.dueText}. It waits at the bottom of your inbox.</p></header>
              <div className="card reasons">
                {remindersFor(item).map((r) => <button key={r} type="button" onClick={() => leave(() => onPark("later", r))}><span>{r}</span></button>)}
              </div>
            </>
          )}
        </>
      )}
    </Sheet>
  );
}
