import { IonContent, IonFooter, IonHeader, IonPage, IonTitle, IonToolbar, useIonRouter, useIonViewDidEnter, useIonViewWillLeave } from "@ionic/react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LockedSheet, holderText } from "../components/Locked";
import { Icon, type Glyph } from "../components/Icon";
import { Filters, Hit, KIND, OUTCOME, Pill, Tile } from "../components/bits";
import type { Approval } from "../data";
import { countByScope, inScope, matchesApproval, matchesDecision, wordsOf, type Scope } from "../lib";
import { useStore } from "../store";

const BROWSE: { label: string; icon: Glyph; tone: string }[] = [
  { label: "Due today", icon: "activity", tone: "tone-expense" },
  { label: "Flagged", icon: "flag", tone: "tone-warn" },
  { label: "Low risk", icon: "shield", tone: "tone-ok" },
  { label: "Sent back", icon: "back", tone: "tone-request" },
];

export function SearchPage() {
  const { pending, history, recent, remember, forget, locks } = useStore();
  const router = useIonRouter();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [locked, setLocked] = useState<Approval | null>(null);
  const field = useRef<HTMLInputElement>(null);

  useIonViewDidEnter(() => { if (!query) field.current?.focus({ preventScroll: true }); }, [query]);
  useIonViewWillLeave(() => field.current?.blur());

  const words = wordsOf(query);
  const typed = words.length > 0;
  const find = (w: string[]) => ({ waiting: pending.filter((a) => matchesApproval(a, w)), decided: history.filter((d) => matchesDecision(d, w)) });
  const all = typed ? find(words) : { waiting: [], decided: [] };
  const everything = [...all.waiting, ...all.decided];
  const waiting = inScope(all.waiting, scope);
  const decided = inScope(all.decided, scope);
  const total = waiting.length + decided.length;

  const run = (q: string) => { setQuery(q); setScope("all"); };
  const clear = () => { run(""); field.current?.focus({ preventScroll: true }); };
  const save = () => { if (typed) remember(query.trim()); };
  const close = () => { save(); setQuery(""); setScope("all"); router.push("/tabs/inbox", "none", "replace"); };

  return (
    <IonPage>
      <IonHeader><IonToolbar><IonTitle>Search</IonTitle></IonToolbar></IonHeader>
      <IonContent fullscreen>
        <IonHeader collapse="condense"><IonToolbar><IonTitle size="large">Search</IonTitle></IonToolbar></IonHeader>
        <div className="page">
          <p className="lead" role="status">{!typed ? "Find by name, amount or request number" : total === 1 ? "1 match" : `${total || "No"} matches`}</p>
          {!typed && recent.length > 0 && (
            <section>
              <div className="between sec-row"><h2 className="sec">Recent</h2><button type="button" className="link" onClick={forget}>Clear</button></div>
              <div className="card recents">{recent.map((r) => <button key={r} type="button" onClick={() => run(r)}><Icon name="activity" size={20} weight={2} />{r}</button>)}</div>
            </section>
          )}
          {!typed && (
            <section>
              <h2 className="sec">Browse</h2>
              <div className="browse">
                {BROWSE.map((b) => {
                  const f = find(wordsOf(b.label));
                  return (
                    <button key={b.label} type="button" className="card" onClick={() => run(b.label)}>
                      <span className="between"><Tile icon={b.icon} tone={b.tone} /><span className="count num">{f.waiting.length + f.decided.length}</span></span>
                      <span className="t-head">{b.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          {everything.length > 0 && <Filters value={scope} counts={countByScope(everything)} onChange={setScope} label="Filter results by type" />}
          {waiting.length > 0 && (
            <section>
              <h2 className="sec">Waiting for you</h2>
              <ul className="card lines links">
                {waiting.map((a) => (
                  <li key={a.id}>
                    <Link to={`/approval/${a.id}`} onClick={(e) => { save(); if (locks.held[a.id]) { e.preventDefault(); setLocked(a); } }}>
                      <Tile icon={a.kind} tone={KIND[a.kind].tone} />
                      <div className="grow">
                        <p className="t-head two"><Hit text={a.title} query={query} /></p>
                        <p className="t-sub two"><Hit text={a.summary} query={query} /></p>
                        <p className="t-sub ink"><Hit text={`${a.requester.name}, ${a.requester.team}`} query={query} /></p>
                        <div className="between gap-top">{locks.held[a.id] ? <Pill tone="tone-tint" icon="lock">{holderText(locks.held[a.id]!)}</Pill> : a.flag ? <Pill tone="tone-warn" alert>{a.flag}</Pill> : <Pill>{a.chips[0]}</Pill>}<span className="value num">{a.value}</span></div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {decided.length > 0 && (
            <section>
              <h2 className="sec">Already decided</h2>
              <ul className="card lines">
                {decided.map((d) => (
                  <li key={d.id}>
                    <Tile icon={d.outcome} tone={OUTCOME[d.outcome].tone} round />
                    <div className="grow"><p className="t-head"><Hit text={d.title} query={query} /></p><p className="t-sub"><Hit text={d.note} query={query} /></p></div>
                    <p className="t-sub num">{d.day === "Today" ? "Today" : "24 Dec"}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {typed && !total && (
            <section className="card empty">
              <Tile icon="search" round />
              <h2>{everything.length && scope !== "all" ? `Nothing in ${KIND[scope].label}` : `No matches for “${query.trim()}”`}</h2>
              <p>{everything.length ? `Other types have matches for “${query.trim()}”.` : "Check the spelling, or try a name, amount or request number."}</p>
              <button type="button" className="btn plain" onClick={everything.length ? () => setScope("all") : clear}>{everything.length ? "Show all types" : "Clear search"}</button>
            </section>
          )}
        </div>
      </IonContent>
      <LockedSheet item={locked} onClose={() => setLocked(null)} />
      <IonFooter className="bar find">
        <button type="button" className="navy round-64" aria-label="Close search" onClick={close}><Icon name="inbox" size={26} /></button>
        <form role="search" className="navy" onSubmit={(e) => { e.preventDefault(); save(); field.current?.blur(); }}>
          <Icon name="search" size={24} weight={2} />
          <input ref={field} type="search" enterKeyHint="search" aria-label="Search approvals" placeholder="Search approvals" value={query} onChange={(e) => run(e.target.value)} />
          {query && <button type="button" className="clear" aria-label="Clear search text" onClick={clear}><span><Icon name="close" size={14} weight={3.2} /></span></button>}
        </form>
      </IonFooter>
    </IonPage>
  );
}
