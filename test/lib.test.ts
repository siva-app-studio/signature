import { describe, expect, it } from "vitest";
import { APPROVALS, PAST, rupees } from "../src/data";
import { byDay, countByScope, describeDue, highlight, historyOf, matchesApproval, neighbours, pendingOf, reviewNext, wordsOf, batchTotal, duration, groupInbox, isReady, nextInReview, remindersFor, type Decisions } from "../src/lib";
import { claim, heldBy, release, STALE_MS } from "../src/locks";

const approved = (...ids: string[]): Decisions => Object.fromEntries(ids.map((id) => [id, { outcome: "approved" as const, time: "10:00" }]));

describe("sample data", () => {
  it("adds up: every expense line and request item matches the total shown", () => {
    for (const a of APPROVALS) {
      if (a.kind === "expense") {
        expect(a.lines.reduce((n, l) => n + l.amount, 0)).toBe(a.total);
        expect(a.value).toBe(rupees(a.total));
        for (const l of a.lines) expect(l.receipt.rows.reduce((n, [, v]) => n + v, 0), l.name).toBe(l.amount);
      }
      const priced = a.kind === "request" ? a.items.filter((i) => i.amount !== undefined) : [];
      if (priced.length) expect(rupees(priced.reduce((n, i) => n + (i.amount ?? 0), 0))).toBe(a.value);
    }
  });
  it("has unique ids and one current step each", () => {
    expect(new Set(APPROVALS.map((a) => a.id)).size).toBe(APPROVALS.length);
    for (const a of APPROVALS) expect(a.steps.filter((s) => s.state === "now")).toHaveLength(1);
  });
  it("flags exactly the ones with a failed check, and lists them first", () => {
    for (const a of APPROVALS) expect(!a.flag, a.id).toBe(isReady(a));
    expect(APPROVALS.map(isReady)).toEqual([false, false, false, false, true, true, true, true]);
  });
  it("groups rupees the Indian way", () => expect(rupees(219400)).toBe("₹2,19,400"));
});

describe("inbox", () => {
  it("drops decided approvals", () => expect(pendingOf(approved("mumbai-client-visit"))).toHaveLength(APPROVALS.length - 1));
  it("counts by type", () => expect(countByScope(APPROVALS)).toEqual({ all: 8, expense: 3, change: 2, request: 3 }));
  it("describes what is due", () => {
    expect(describeDue(APPROVALS.filter((a) => a.due === "today"))).toBe("One expense, one change");
    expect(describeDue([{ kind: "request" }, { kind: "request" }])).toBe("Two requests");
  });
});

describe("moving between approvals", () => {
  it("stops at both ends", () => {
    expect(neighbours(APPROVALS[0]!.id, APPROVALS).previous).toBeUndefined();
    expect(neighbours(APPROVALS.at(-1)!.id, APPROVALS).next).toBeUndefined();
  });
  it("reviews the following one, then wraps to the first still waiting", () => {
    expect(reviewNext("chg0041872", approved("chg0041872"))?.id).toBe("req0028127");
    expect(reviewNext("req0028139", approved("req0028139"))?.id).toBe("mumbai-client-visit");
    expect(reviewNext("chg0041872", approved("chg0041872"), { req0028127: 1 })?.id).toBe("req0028114");
    expect(reviewNext("req0028127", approved(...APPROVALS.map((a) => a.id)))).toBeUndefined();
  });
});

describe("activity", () => {
  it("puts new decisions first, with the reason", () => {
    const h = historyOf({ ...approved("req0028114"), "chg0041872": { outcome: "back", reason: "Schedule conflict", time: "10:05" } });
    expect(h[0]).toMatchObject({ title: "Renew payment gateway certificates", note: "Sent back, schedule conflict" });
    expect(h[1]?.note).toBe("Approved, now with IT fulfilment");
    expect(h).toHaveLength(PAST.length + 2);
    expect(byDay(h).map(([day]) => day)).toEqual(["Today", "Thursday 24 December"]);
  });
});

describe("search", () => {
  const find = (q: string) => APPROVALS.filter((a) => matchesApproval(a, wordsOf(q))).map((a) => a.id);
  it("finds by name, ticket number and amount, with or without commas", () => {
    expect(find("priya")).toEqual(["mumbai-client-visit"]);
    expect(find("chg0041872")).toEqual(["chg0041872"]);
    expect(find("₹2,19,400")).toEqual(["req0028114"]);
    expect(find("219400")).toEqual(["req0028114"]);
  });
  it("needs every word to match", () => expect(find("laptop priya")).toEqual([]));
  it("answers the browse tiles", () => {
    expect(find("Due today")).toHaveLength(2);
    expect(find("Flagged")).toHaveLength(4);
    expect(find("Low risk")).toEqual(["chg0041903"]);
  });
  it("highlights the first match and keeps its case", () => expect(highlight("Design Team offsite", "team")).toEqual(["Design ", "Team", " offsite"]));
});

describe("approving faster", () => {
  it("splits the inbox into ready, needs a look and parked", () => {
    const g = groupInbox(APPROVALS, { chg0041903: { type: "asked", text: "Who is on call?", time: "10:00" } });
    expect([g.ready.length, g.look.length, g.parked.length]).toEqual([3, 4, 1]);
  });
  it("adds up a batch, counting changes apart", () => {
    expect(batchTotal(APPROVALS.filter(isReady))).toBe("₹22,729 and 1 change");
    expect(batchTotal(APPROVALS.filter((a) => a.id === "chg0041903"))).toBe("1 change");
  });
  it("moves through a review, skipping what is parked or open elsewhere, then ends", () => {
    const ids = ["a", "b", "c"];
    expect(nextInReview(ids, "a", {}, {})).toBe("b");
    expect(nextInReview(ids, "a", {}, { b: true })).toBe("c");
    expect(nextInReview(ids, "c", {}, {})).toBe("a");
    expect(nextInReview(ids, "c", approved("a", "b"), {})).toBeUndefined();
  });
  it("never offers a reminder after a due date of today", () => {
    expect(remindersFor(APPROVALS[0]!)).not.toContain("Tomorrow, 09:00");
  });
  it("words durations", () => expect([1000, 48000, 60000, 80000].map(duration)).toEqual(["1 second", "48 seconds", "1 min", "1 min 20 sec"]));
});

describe("one person at a time", () => {
  const me = { name: "You", device: "phone" };
  const rohan = { name: "Rohan Mehta", device: "laptop" };
  it("gives an approval to whoever opens it first", () => {
    const t = claim({}, "x", rohan, 0);
    expect(heldBy(t, "x", "phone", 1000)?.name).toBe("Rohan Mehta");
    expect(heldBy(t, "x", "laptop", 1000)).toBeUndefined();
    expect(claim(t, "x", me, 1000)).toBe(t);
  });
  it("only lets the holder release it", () => {
    const t = claim({}, "x", rohan, 0);
    expect(release(t, "x", "phone")).toBe(t);
    expect(release(t, "x", "laptop")).toEqual({});
  });
  it("keeps the start time while it is renewed, and frees it when the holder disappears", () => {
    const t = claim(claim({}, "x", rohan, 0), "x", rohan, 9000);
    expect(t.x).toMatchObject({ since: 0, seen: 9000 });
    expect(heldBy(t, "x", "phone", 9000 + STALE_MS)).toBeUndefined();
    expect(claim(t, "x", me, 9000 + STALE_MS).x?.name).toBe("You");
  });
});
