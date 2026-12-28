# What makes approving faster

Research behind the inbox, checked on 28 December 2026. Figures from vendors describe their own customers and are not independent studies.

## Built in this app

| Problem | What the research says | What the app does |
| --- | --- | --- |
| Easy and hard approvals sit in one list | Ramp and Navan split them into ready and needs review [1][2] | Ready to approve and Needs a look, with one button for the ready ones |
| The approver has to work out what is wrong | Ramp shows the policy rule behind each recommendation [1] | Checks, failures first, with a normal amount to compare against |
| Treating every change the same wastes attention | DORA advises extra scrutiny for high-risk changes only [3] | Only a failed check asks for a closer look |
| Too many requests lead to approving without reading | Known as approval fatigue [4] | Flagged approvals can never be approved from the list or in a batch |
| A small question means sending it back | Navan drafts a message that asks for the missing detail [2] | Ask a question, and the approval stays with you |
| Two approvers open the same record | ServiceNow shows who else is viewing, but people have to ask for a lock [5] | One person at a time |

Clearing the eight sample approvals takes 12 taps and 5 Face ID checks. Opening each one in turn in the first version took 25 taps and 8 checks.

## One person at a time

- Opening an approval holds it. Everyone else sees who has it, but none of the details, from the inbox, search or a direct link.
- A held approval leaves other people's batch, selection and review.
- It is released when the holder leaves, decides, or does nothing for 5 minutes. If a phone dies, it is free after 14 seconds.
- "Tell me when it is free" sends a message as soon as that happens.
- A decided approval is a record, so anyone can read it.

To try it, open two browser windows side by side: `http://localhost:5177` and `http://localhost:5177/?as=Hana%20Kim`. Open the same approval in both. Only the lock is shared between windows. Decisions are not, until there is a server.

`src/locks.ts` holds the rules. In a real build the server must own them: it decides who was first, and it refuses a decision from anyone who does not hold the approval.

## Worth adding when there is a server

1. **Approve from the notification.** ServiceNow already supports buttons on a push message [6]. Ready approvals only.
2. **Reminders and hand-over.** Remind the approver after 48 hours, then move it to their delegate.
3. **Approve low-risk items by rule.** Navan says 73% of its expenses are approved this way [2]. This is a policy decision for finance and IT.
4. **Approve part of an expense report.** Concur's help page lists this as not possible in its mobile app [7]. The page is from 2022, so check it again.

## Sources

1. [Ramp, Policy Agent overview](https://support.ramp.com/policy-agent-overview)
2. [Navan, Clean books start at approval](https://navan.com/blog/clean-books-start-at-approval)
3. [DORA, Streamlining change approval](https://dora.dev/capabilities/streamlining-change-approval/)
4. [Gravitee, Approval fatigue](https://www.gravitee.io/approval-fatigue.html)
5. ServiceNow, [record presence](https://www.servicenow.com/docs/r/GOfWgam_hnLy1~sy07BOkA/vmxBXO8WjzhhaX3Oic~KXg) and a [request for a lock](https://www.servicenow.com/community/developer-forum/ability-to-lock-a-servicenow-record-for-a-user-at-a-time/m-p/2520961)
6. [ServiceNow, Push notifications](https://www.servicenow.com/docs/r/7LhbZn3yz3Q58qhjZoU9iQ/zcZlR~6lh45EOGbsc3udCA)
7. [SAP Concur, What approvers can do in the mobile app](https://community.concur.com/t5/Support-and-FAQs/As-an-Expense-Approver-What-Can-I-Do-on-the-SAP-Concur-Mobile/ba-p/23902)
