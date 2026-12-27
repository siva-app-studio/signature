/** Sample data. Every name, amount and ticket number is made up. */

export type Kind = "expense" | "change" | "request";
export type IconName = "flight" | "hotel" | "meal" | "cab" | "venue";

export interface Step {
  name: string;
  note: string;
  state: "done" | "now" | "next";
}

interface Base {
  id: string;
  due: "today" | "week";
  title: string;
  /** Short title for the detail screen and messages. */
  short: string;
  summary: string;
  chips: string[];
  requester: { name: string; first: string; initials: string; team: string };
  /** What the inbox shows on the right: an amount, a risk or a length of time. */
  value: string;
  /** A policy or schedule warning. Flagged approvals must be opened before a decision. */
  flag?: string;
  reference: string;
  /** How the decision sheet describes it, such as "₹48,620 for Mumbai client visit". */
  what: string;
  steps: Step[];
  reasons: string[];
}

export interface Expense extends Base {
  kind: "expense";
  total: number;
  warning?: { title: string; note: string };
  lines: { name: string; note: string; amount: number; icon: IconName; over?: boolean }[];
  facts: [label: string, value: string][];
}

export interface Change extends Base {
  kind: "change";
  risk: { label: string; level: 1 | 2 | 3 | 4; note: string };
  schedule: {
    title: string;
    warning?: string;
    /** Hours along the axis, for example [20, 21, 22, 23]. The axis ends one hour after the last. */
    hours: number[];
    from: number;
    to: number;
    clash?: { name: string; from: number; to: number };
  };
  plans: { name: string; text: string }[];
}

export interface ServiceRequest extends Base {
  kind: "request";
  person: { initials: string; title: string; note: string };
  why: string;
  items: { name: string; note: string; amount?: number }[];
  facts: [label: string, value: string][];
}

export type Approval = Expense | Change | ServiceRequest;

const wrongCostCentre = "Wrong cost centre";
const other = "Something else";

export const APPROVALS: Approval[] = [
  {
    id: "mumbai-client-visit",
    kind: "expense",
    due: "today",
    title: "Mumbai client visit, 14 to 17 December",
    short: "Mumbai client visit",
    summary: "Return flight, 3 hotel nights, client dinner and 4 cab rides",
    chips: ["Concur", "4 expenses"],
    requester: { name: "Priya Raman", first: "Priya", initials: "PR", team: "Enterprise sales" },
    value: "₹48,620",
    flag: "1 item over limit",
    reference: "Concur expense report",
    what: "₹48,620 for Mumbai client visit",
    total: 48620,
    warning: {
      title: "Client dinner is ₹1,480 over the ₹5,000 meal limit",
      note: "Priya wrote: Six people from the client team joined us.",
    },
    lines: [
      { name: "Return flight", note: "14 Dec, receipt attached", amount: 18400, icon: "flight" },
      { name: "Hotel, 3 nights", note: "Receipt attached", amount: 21600, icon: "hotel" },
      { name: "Client dinner", note: "15 Dec, over limit", amount: 6480, icon: "meal", over: true },
      { name: "Cabs", note: "4 rides, receipts attached", amount: 2140, icon: "cab" },
    ],
    facts: [
      ["Trip dates", "14 to 17 Dec"],
      ["Cost centre", "4410 West region"],
      ["Budget left after this", "₹1,32,000"],
    ],
    steps: [
      { name: "Rohan Mehta, team lead", note: "Approved on 22 Dec", state: "done" },
      { name: "You", note: "Due today", state: "now" },
      { name: "Finance audit", note: "After you approve", state: "next" },
    ],
    reasons: ["Over the policy limit", "Receipt missing or unclear", wrongCostCentre, other],
  },
  {
    id: "chg0041872",
    kind: "change",
    due: "today",
    title: "Renew payment gateway certificates",
    short: "Renew payment gateway certificates",
    summary: "Affects Checkout and Payments on Sat 9 Jan, 22:00 to 23:30",
    chips: ["CHG0041872", "No downtime"],
    requester: { name: "Daniel Okafor", first: "Daniel", initials: "DO", team: "Platform operations" },
    value: "Moderate risk",
    flag: "1 schedule conflict",
    reference: "ServiceNow change CHG0041872",
    what: "Certificate renewal on Sat 9 Jan, 22:00",
    risk: { label: "Moderate risk", level: 2, note: "Affects Checkout and Payments. No downtime expected." },
    schedule: {
      title: "Sat 9 Jan, 22:00 to 23:30",
      warning: "Overlaps another change by 30 min",
      hours: [20, 21, 22, 23],
      from: 22,
      to: 23.5,
      clash: { name: "Database patch", from: 21, to: 22.5 },
    },
    plans: [
      { name: "Rollout plan", text: "Install the new certificate on the standby node, switch traffic over, then update the primary node." },
      { name: "Backout plan", text: "Switch traffic back to the node that still holds the current certificate. Takes about 5 minutes." },
      { name: "Test results", text: "Passed in staging on 23 Dec. Test payments cleared on all card types." },
    ],
    steps: [
      { name: "Hana Kim, service owner", note: "Approved on 24 Dec", state: "done" },
      { name: "You", note: "Due today", state: "now" },
      { name: "Change board", note: "Meets Thu 7 Jan", state: "next" },
    ],
    reasons: ["Schedule conflict", "Backout plan needs work", "Testing not complete", other],
  },
  {
    id: "req0028114",
    kind: "request",
    due: "week",
    title: "Laptop kit for new joiner, Kabir Das",
    short: "Laptop kit for new joiner",
    summary: "Developer laptop, 27 inch monitor and docking station",
    chips: ["REQ0028114", "3 items", "By Thu 31 Dec"],
    requester: { name: "Meera Nair", first: "Meera", initials: "MN", team: "Product engineering" },
    value: "₹2,19,400",
    reference: "ServiceNow request REQ0028114",
    what: "₹2,19,400 for a laptop kit",
    person: { initials: "KD", title: "For Kabir Das", note: "Joins Mon 11 Jan, Bengaluru office" },
    why: "Kabir builds the mobile app and needs a laptop that can run two simulators.",
    items: [
      { name: "Developer laptop, 14 inch", note: "In stock", amount: 184000 },
      { name: "Monitor, 27 inch", note: "In stock", amount: 22500 },
      { name: "Docking station", note: "Arrives in 5 days", amount: 12900 },
    ],
    facts: [
      ["Needed by", "Fri 8 Jan"],
      ["Approve by", "Thu 31 Dec"],
      ["Cost centre", "2205 Product"],
    ],
    steps: [
      { name: "Meera Nair, hiring manager", note: "Submitted on 26 Dec", state: "done" },
      { name: "You", note: "Due Thu 31 Dec", state: "now" },
      { name: "IT fulfilment", note: "Ships after you approve", state: "next" },
    ],
    reasons: ["Cheaper option available", "Not enough detail", wrongCostCentre, other],
  },
  {
    id: "design-offsite",
    kind: "expense",
    due: "week",
    title: "Design team offsite, travel and meals",
    short: "Design team offsite",
    summary: "Venue, lunch and shared cabs for 9 people in Bengaluru",
    chips: ["Concur", "3 expenses", "Within limits"],
    requester: { name: "Arjun Shah", first: "Arjun", initials: "AS", team: "Product design" },
    value: "₹12,350",
    reference: "Concur expense report",
    what: "₹12,350 for Design team offsite",
    total: 12350,
    lines: [
      { name: "Venue, half day", note: "18 Dec, receipt attached", amount: 5500, icon: "venue" },
      { name: "Lunch for 9", note: "18 Dec, receipt attached", amount: 4950, icon: "meal" },
      { name: "Shared cabs", note: "3 rides, receipts attached", amount: 1900, icon: "cab" },
    ],
    facts: [
      ["Offsite date", "18 Dec"],
      ["Cost centre", "2210 Design"],
      ["Budget left after this", "₹64,000"],
    ],
    steps: [
      { name: "Arjun Shah, design lead", note: "Submitted on 23 Dec", state: "done" },
      { name: "You", note: "Due Fri 1 Jan", state: "now" },
      { name: "Finance audit", note: "After you approve", state: "next" },
    ],
    reasons: ["Over the policy limit", "Receipt missing or unclear", wrongCostCentre, other],
  },
  {
    id: "chg0041903",
    kind: "change",
    due: "week",
    title: "Restart reporting server before month end",
    short: "Restart reporting server",
    summary: "Planned restart on Sun 3 Jan, 06:00 to 06:15, no user impact",
    chips: ["CHG0041903", "15 min", "Tested"],
    requester: { name: "Lin Wei", first: "Lin", initials: "LW", team: "Data platform" },
    value: "Low risk",
    reference: "ServiceNow change CHG0041903",
    what: "Reporting server restart on Sun 3 Jan, 06:00",
    risk: { label: "Low risk", level: 1, note: "Affects Reporting only. Nobody is scheduled to use it at that time." },
    schedule: { title: "Sun 3 Jan, 06:00 to 06:15", hours: [5, 6, 7], from: 6, to: 6.25 },
    plans: [
      { name: "Rollout plan", text: "Pause scheduled reports, restart the server, then resume the reports and check the queue." },
      { name: "Backout plan", text: "Move reports to the standby server. Takes about 10 minutes." },
      { name: "Test results", text: "The same restart ran in staging on 21 Dec without errors." },
    ],
    steps: [
      { name: "Lin Wei, data platform", note: "Submitted on 24 Dec", state: "done" },
      { name: "You", note: "Due Fri 1 Jan", state: "now" },
      { name: "Data platform", note: "Runs the restart on Sun 3 Jan", state: "next" },
    ],
    reasons: ["Schedule conflict", "Backout plan needs work", "Testing not complete", other],
  },
  {
    id: "req0028127",
    kind: "request",
    due: "week",
    title: "Finance folder access for the audit team",
    short: "Finance folder access",
    summary: "Read-only access to the year-end close folder until March",
    chips: ["REQ0028127", "Read only", "2 people"],
    requester: { name: "Sofia Costa", first: "Sofia", initials: "SC", team: "Finance control" },
    value: "90 days",
    reference: "ServiceNow request REQ0028127",
    what: "Finance folder access for 90 days",
    person: { initials: "AT", title: "For the audit team", note: "Two people, London office" },
    why: "The auditors need to read the year-end close files. They cannot change or share them.",
    items: [
      { name: "Year-end close folder", note: "Read only" },
      { name: "Access ends by itself", note: "After 90 days, on 31 March" },
    ],
    facts: [
      ["Starts", "Thu 31 Dec"],
      ["Approve by", "Wed 30 Dec"],
      ["Data level", "Confidential"],
    ],
    steps: [
      { name: "Sofia Costa, finance control", note: "Submitted on 25 Dec", state: "done" },
      { name: "You", note: "Due Wed 30 Dec", state: "now" },
      { name: "IT access team", note: "Opens access after you approve", state: "next" },
    ],
    reasons: ["Access is too broad", "Not enough detail", "Shorter period needed", other],
  },
];

export type Outcome = "approved" | "back" | "rejected";

export interface Decision {
  id: string;
  kind: Kind;
  title: string;
  outcome: Outcome;
  note: string;
  day: string;
  time: string;
}

/** Decisions made before the app opened. */
export const PAST: Decision[] = [
  { id: "p1", kind: "expense", title: "Sales kickoff travel", outcome: "approved", note: "Approved, now with finance", day: "Today", time: "09:12" },
  { id: "p2", kind: "expense", title: "Client gifts", outcome: "back", note: "Sent back, receipt missing", day: "Today", time: "08:55" },
  { id: "p3", kind: "change", title: "Patch mail servers", outcome: "approved", note: "Approved, change completed", day: "Thursday 24 December", time: "17:40" },
  { id: "p4", kind: "request", title: "Design software, 5 seats", outcome: "approved", note: "Approved, delivered", day: "Thursday 24 December", time: "16:05" },
  { id: "p5", kind: "change", title: "Firewall rule change", outcome: "rejected", note: "Rejected, no backout plan", day: "Thursday 24 December", time: "11:30" },
  { id: "p6", kind: "expense", title: "Team lunch", outcome: "approved", note: "Approved, paid", day: "Thursday 24 December", time: "10:18" },
];

export const DELEGATES: { kind: Kind; limit: string; who: string }[] = [
  { kind: "expense", limit: "Up to ₹50,000", who: "Rohan Mehta" },
  { kind: "change", limit: "Low and moderate risk", who: "Hana Kim" },
  { kind: "request", limit: "Up to ₹1,00,000", who: "Rohan Mehta" },
];

/** Indian digit grouping: 219400 becomes ₹2,19,400. */
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
