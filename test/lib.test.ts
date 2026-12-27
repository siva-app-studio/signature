import { describe, expect, it } from "vitest";
import { APPROVALS, PAST, rupees } from "../src/data";
import { byDay, countByScope, describeDue, highlight, historyOf, matchesApproval, neighbours, pendingOf, reviewNext, wordsOf, type Decisions } from "../src/lib";

const approved = (...ids: string[]): Decisions => Object.fromEntries(ids.map((id) => [id, { outcome: "approved" as const, time: "10:00" }]));

describe("sample data", () => {
  it("adds up: every expense line and request item matches the total shown", () => {
    for (const a of APPROVALS) {
      if (a.kind === "expense") {
        expect(a.lines.reduce((n, l) => n + l.amount, 0)).toBe(a.total);
        expect(a.value).toBe(rupees(a.total));
      }
      const priced = a.kind === "request" ? a.items.filter((i) => i.amount !== undefined) : [];
      if (priced.length) expect(rupees(priced.reduce((n, i) => n + (i.amount ?? 0), 0))).toBe(a.value);
    }
  });
  it("has unique ids and one current step each", () => {
    expect(new Set(APPROVALS.map((a) => a.id)).size).toBe(APPROVALS.length);
    for (const a of APPROVALS) expect(a.steps.filter((s) => s.state === "now")).toHaveLength(1);
  });
  it("groups rupees the Indian way", () => expect(rupees(219400)).toBe("₹2,19,400"));
});

describe("inbox", () => {
  it("drops decided approvals", () => expect(pendingOf(approved("mumbai-client-visit"))).toHaveLength(APPROVALS.length - 1));
  it("counts by type", () => expect(countByScope(APPROVALS)).toEqual({ all: 6, expense: 2, change: 2, request: 2 }));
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
    expect(reviewNext("chg0041872", approved("chg0041872"))?.id).toBe("req0028114");
    expect(reviewNext("req0028127", approved("req0028127"))?.id).toBe("mumbai-client-visit");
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
    expect(find("Flagged")).toHaveLength(2);
    expect(find("Low risk")).toEqual(["chg0041903"]);
  });
  it("highlights the first match and keeps its case", () => expect(highlight("Design Team offsite", "team")).toEqual(["Design ", "Team", " offsite"]));
});
