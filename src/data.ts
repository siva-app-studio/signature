/** Sample data. Every name, amount and ticket number is made up. */

export type Kind = "expense" | "change" | "request";
export type IconName = "flight" | "hotel" | "meal" | "cab" | "venue" | "phone" | "wifi";

export interface Step {
  name: string;
  note: string;
  state: "done" | "now" | "next";
}

/** One rule the request was tested against. A failed check is why it needs a look. */
export interface Check {
  ok: boolean;
  text: string;
  note?: string;
}

export interface Receipt {
  from: string;
  rows: [label: string, amount: number][];
  note?: string;
}

interface Base {
  id: string;
  due: "today" | "week";
  dueText: string;
  title: string;
  /** Short title for the detail screen and messages. */
  short: string;
  summary: string;
  chips: string[];
  requester: { name: string; first: string; initials: string; team: string };
  /** What the inbox shows on the right: an amount, a risk or a length of time. */
  value: string;
  /** The failed check in a few words. Flagged approvals must be opened before a decision. */
  flag?: string;
  checks: Check[];
  reference: string;
  /** How the decision sheet describes it, such as "₹48,620 for Mumbai client visit". */
  what: string;
  steps: Step[];
  reasons: string[];
}

export interface Expense extends Base {
  kind: "expense";
  total: number;
  lines: { name: string; note: string; amount: number; icon: IconName; over?: boolean; receipt: Receipt }[];
  facts: [label: string, value: string][];
}

export interface Change extends Base {
  kind: "change";
  risk: { label: string; level: 1 | 2 | 3 | 4; note: string };
  schedule: {
    title: string;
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

/** In review order: the ones that need a look first, soonest due at the top. */
export const APPROVALS: Approval[] = [
  {
    id: "mumbai-client-visit",
    kind: "expense",
    due: "today",
    dueText: "Due today",
    title: "Mumbai client visit, 14 to 17 December",
    short: "Mumbai client visit",
    summary: "Return flight, 3 hotel nights, client dinner and 4 cab rides",
    chips: ["Concur", "4 expenses"],
    requester: { name: "Priya Raman", first: "Priya", initials: "PR", team: "Enterprise sales" },
    value: "₹48,620",
    flag: "1 item over limit",
    checks: [
      { ok: false, text: "Client dinner is ₹1,480 over the ₹5,000 meal limit", note: "Priya wrote: Six people from the client team joined us." },
      { ok: true, text: "Every expense has a receipt" },
      { ok: true, text: "Normal for this trip", note: "Priya's last 3 Mumbai trips averaged ₹46,200" },
      { ok: true, text: "Within the cost centre budget" },
    ],
    reference: "Concur expense report",
    what: "₹48,620 for Mumbai client visit",
    total: 48620,
    lines: [
      { name: "Return flight", note: "14 Dec, receipt attached", amount: 18400, icon: "flight", receipt: { from: "Airline e-ticket", rows: [["Return fare", 15800], ["Taxes and fees", 2600]] } },
      { name: "Hotel, 3 nights", note: "Receipt attached", amount: 21600, icon: "hotel", receipt: { from: "Hotel invoice", rows: [["Room, 3 nights", 18305], ["GST 18%", 3295]] } },
      { name: "Client dinner", note: "15 Dec, over limit", amount: 6480, icon: "meal", over: true, receipt: { from: "Restaurant bill, 15 Dec", rows: [["Dinner for 6", 6171], ["GST 5%", 309]], note: "₹1,080 for each person" } },
      { name: "Cabs", note: "4 rides, receipts attached", amount: 2140, icon: "cab", receipt: { from: "4 cab receipts", rows: [["Airport to hotel", 780], ["Hotel to client office", 320], ["Client office to hotel", 340], ["Hotel to airport", 700]] } },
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
    dueText: "Due today",
    title: "Renew payment gateway certificates",
    short: "Renew payment gateway certificates",
    summary: "Affects Checkout and Payments on Sat 9 Jan, 22:00 to 23:30",
    chips: ["CHG0041872", "No downtime"],
    requester: { name: "Daniel Okafor", first: "Daniel", initials: "DO", team: "Platform operations" },
    value: "Moderate risk",
    flag: "1 schedule conflict",
    checks: [
      { ok: false, text: "Overlaps Database patch by 30 minutes", note: "That change runs from 21:00 to 22:30 the same night" },
      { ok: true, text: "Tests passed in staging" },
      { ok: true, text: "Backout plan takes 5 minutes" },
      { ok: true, text: "Service owner has approved" },
    ],
    reference: "ServiceNow change CHG0041872",
    what: "Certificate renewal on Sat 9 Jan, 22:00",
    risk: { label: "Moderate risk", level: 2, note: "Affects Checkout and Payments. No downtime expected." },
    schedule: {
      title: "Sat 9 Jan, 22:00 to 23:30",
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
    id: "req0028127",
    kind: "request",
    due: "week",
    dueText: "Due Wed 30 Dec",
    title: "Finance folder access for the audit team",
    short: "Finance folder access",
    summary: "Read-only access to the year-end close folder until March",
    chips: ["REQ0028127", "Read only", "2 people"],
    requester: { name: "Sofia Costa", first: "Sofia", initials: "SC", team: "Finance control" },
    value: "90 days",
    flag: "Confidential data",
    checks: [
      { ok: false, text: "The folder holds confidential data", note: "Read only. Nobody can change or share the files." },
      { ok: true, text: "Access ends by itself after 90 days" },
      { ok: true, text: "Both people finished data training" },
      { ok: true, text: "Same access was approved last year" },
    ],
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
  {
    id: "req0028114",
    kind: "request",
    due: "week",
    dueText: "Due Thu 31 Dec",
    title: "Laptop kit for new joiner, Kabir Das",
    short: "Laptop kit for new joiner",
    summary: "Developer laptop, 27 inch monitor and docking station",
    chips: ["REQ0028114", "3 items"],
    requester: { name: "Meera Nair", first: "Meera", initials: "MN", team: "Product engineering" },
    value: "₹2,19,400",
    flag: "Over ₹1,00,000",
    checks: [
      { ok: false, text: "Over the ₹1,00,000 limit for a quick approval", note: "Similar kits cost ₹1,95,000 to ₹2,30,000" },
      { ok: true, text: "All items are on the standard list" },
      { ok: true, text: "Within the Product budget" },
      { ok: true, text: "Start date is confirmed" },
    ],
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
    dueText: "Due Fri 1 Jan",
    title: "Design team offsite, travel and meals",
    short: "Design team offsite",
    summary: "Venue, lunch and shared cabs for 9 people in Bengaluru",
    chips: ["Concur", "3 expenses", "Within limits"],
    requester: { name: "Arjun Shah", first: "Arjun", initials: "AS", team: "Product design" },
    value: "₹12,350",
    checks: [
      { ok: true, text: "Every expense is within its limit" },
      { ok: true, text: "Every expense has a receipt" },
      { ok: true, text: "Within the cost centre budget" },
    ],
    reference: "Concur expense report",
    what: "₹12,350 for Design team offsite",
    total: 12350,
    lines: [
      { name: "Venue, half day", note: "18 Dec, receipt attached", amount: 5500, icon: "venue", receipt: { from: "Venue invoice, 18 Dec", rows: [["Half-day hire", 4661], ["GST 18%", 839]] } },
      { name: "Lunch for 9", note: "18 Dec, receipt attached", amount: 4950, icon: "meal", receipt: { from: "Restaurant bill, 18 Dec", rows: [["Lunch for 9", 4714], ["GST 5%", 236]], note: "₹550 for each person" } },
      { name: "Shared cabs", note: "3 rides, receipts attached", amount: 1900, icon: "cab", receipt: { from: "3 cab receipts", rows: [["Office to venue, cab 1", 650], ["Office to venue, cab 2", 600], ["Venue to office", 650]] } },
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
    dueText: "Due Fri 1 Jan",
    title: "Restart reporting server before month end",
    short: "Restart reporting server",
    summary: "Planned restart on Sun 3 Jan, 06:00 to 06:15, no user impact",
    chips: ["CHG0041903", "15 min", "Tested"],
    requester: { name: "Lin Wei", first: "Lin", initials: "LW", team: "Data platform" },
    value: "Low risk",
    checks: [
      { ok: true, text: "Low risk, no user impact" },
      { ok: true, text: "Tests passed in staging" },
      { ok: true, text: "No other change at that time" },
      { ok: true, text: "Backout plan takes 10 minutes" },
    ],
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
    id: "phone-internet-december",
    kind: "expense",
    due: "week",
    dueText: "Due Mon 4 Jan",
    title: "Phone and home internet, December",
    short: "Phone and home internet",
    summary: "Monthly mobile plan and home internet for field work",
    chips: ["Concur", "2 expenses", "Within limits"],
    requester: { name: "Noah Fernandes", first: "Noah", initials: "NF", team: "Field service" },
    value: "₹1,979",
    checks: [
      { ok: true, text: "Within the ₹2,500 monthly limit" },
      { ok: true, text: "Every expense has a receipt" },
      { ok: true, text: "Same amount as the last 5 months" },
    ],
    reference: "Concur expense report",
    what: "₹1,979 for phone and internet",
    total: 1979,
    lines: [
      { name: "Mobile plan", note: "December, receipt attached", amount: 799, icon: "phone", receipt: { from: "Mobile bill, December", rows: [["Monthly plan", 677], ["GST 18%", 122]] } },
      { name: "Home internet", note: "December, receipt attached", amount: 1180, icon: "wifi", receipt: { from: "Internet bill, December", rows: [["Monthly plan", 1000], ["GST 18%", 180]] } },
    ],
    facts: [
      ["Month", "December"],
      ["Cost centre", "3120 Field service"],
      ["Budget left after this", "₹41,500"],
    ],
    steps: [
      { name: "Noah Fernandes, field service", note: "Submitted on 26 Dec", state: "done" },
      { name: "You", note: "Due Mon 4 Jan", state: "now" },
      { name: "Finance audit", note: "After you approve", state: "next" },
    ],
    reasons: ["Over the policy limit", "Receipt missing or unclear", wrongCostCentre, other],
  },
  {
    id: "req0028139",
    kind: "request",
    due: "week",
    dueText: "Due Mon 4 Jan",
    title: "Design software renewal, 1 seat",
    short: "Design software renewal",
    summary: "One-year renewal of a licence that ends on 15 January",
    chips: ["REQ0028139", "1 seat", "Renewal"],
    requester: { name: "Elena Petrova", first: "Elena", initials: "EP", team: "Brand studio" },
    value: "₹8,400",
    checks: [
      { ok: true, text: "Under the ₹25,000 software limit" },
      { ok: true, text: "Elena used it on 21 of the last 30 days" },
      { ok: true, text: "Same price as last year" },
    ],
    reference: "ServiceNow request REQ0028139",
    what: "₹8,400 for a software renewal",
    person: { initials: "EP", title: "For Elena Petrova", note: "Brand studio, Mumbai office" },
    why: "Elena uses this every week for packaging artwork. The current licence ends on 15 January.",
    items: [{ name: "Design software, 1 year", note: "Renews on 15 Jan", amount: 8400 }],
    facts: [
      ["Licence ends", "Fri 15 Jan"],
      ["Approve by", "Mon 4 Jan"],
      ["Cost centre", "2230 Brand"],
    ],
    steps: [
      { name: "Elena Petrova, brand studio", note: "Submitted on 26 Dec", state: "done" },
      { name: "You", note: "Due Mon 4 Jan", state: "now" },
      { name: "IT fulfilment", note: "Renews it after you approve", state: "next" },
    ],
    reasons: ["Cheaper option available", "Not enough detail", wrongCostCentre, other],
  },
];

export type Outcome = "approved" | "back" | "rejected";

export interface Decision {
  id: string;
  kind: Kind;
  title: string;
  outcome: Outcome;
  note: string;
  comment?: string;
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

/** Quick questions for the requester, so an answer does not need a send-back. */
export const QUESTIONS: Record<Kind, string[]> = {
  expense: ["Was this agreed before the spend?", "Who attended?", "Can you attach a clearer receipt?"],
  change: ["Can this move to avoid other changes?", "Who is on call during the change?", "What will users notice?"],
  request: ["Is there a cheaper option?", "Is a shorter period enough?", "What happens if this waits a month?"],
};

/** Indian digit grouping: 219400 becomes ₹2,19,400. */
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
