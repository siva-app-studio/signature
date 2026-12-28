<div align="center">

<img src="public/icon.svg" width="88" alt="Signature app icon">

# Signature

**Every approval in one place.** Expenses, IT changes and service requests, signed off from your phone.

`Ionic React 9` · `Capacitor` · `TypeScript` · `Light and dark`

<img src="docs/screens/demo.gif" width="300" alt="Demo: launch, approve four ready items together, try to open one that Rohan has open, then review the rest one by one">

</div>

> This is a UI and UX project. All names, amounts and ticket numbers are made up, and nothing connects to Concur or ServiceNow yet.

## Fast by design

| Approve the easy ones together | See why one needs a look | One person at a time |
| :---: | :---: | :---: |
| <img src="docs/screens/batch.png" width="240" alt="Sheet listing four ready approvals with one Approve button"> | <img src="docs/screens/expense.png" width="240" alt="Expense report in a review, with the failed check at the top"> | <img src="docs/screens/locked.png" width="240" alt="Message saying Rohan has this approval open"> |
| They passed every check. Leave any out. | Failed checks come first. Then the next one slides in. | While one person has it open, nobody else can open the details. |

| Look at the receipt | Ask without sending back | Review finished |
| :---: | :---: | :---: |
| <img src="docs/screens/receipt.png" width="240" alt="Restaurant receipt with the total and cost for each person"> | <img src="docs/screens/ask.png" width="240" alt="Quick questions to send to Priya"> | <img src="docs/screens/finished.png" width="240" alt="Review finished, with the time it took"> |

All eight sample approvals take 12 taps, down from 25. [docs/fast-approvals.md](docs/fast-approvals.md) has the research, the lock rules and what to add next.

**Try the lock:** open `http://localhost:5177` and `http://localhost:5177/?as=Hana%20Kim` in two windows, then open the same approval in both.

## Every screen

| Inbox | Change request | Service request | Approve |
| :---: | :---: | :---: | :---: |
| <img src="docs/screens/inbox.png" width="190" alt="Inbox split into ready and needs a look"> | <img src="docs/screens/change.png" width="190" alt="Change request with risk level and a schedule clash"> | <img src="docs/screens/request.png" width="190" alt="Service request for a laptop kit"> | <img src="docs/screens/approve.png" width="190" alt="Approve sheet that repeats the failed check"> |

| Send back | Swipe a row | Select several | Search |
| :---: | :---: | :---: | :---: |
| <img src="docs/screens/send-back.png" width="190" alt="Send back sheet with a list of reasons"> | <img src="docs/screens/swipe.png" width="190" alt="A row swiped open to show Send back and Approve"> | <img src="docs/screens/select.png" width="190" alt="Two approvals selected, with an Approve 2 button"> | <img src="docs/screens/results.png" width="190" alt="Search results for team, with matches highlighted"> |

<details>
<summary><b>More screens</b>: launch, activity, delegate, search home</summary>

| Launch | Activity | Delegate | Search home |
| :---: | :---: | :---: | :---: |
| <img src="docs/screens/launch.png" width="190" alt="Launch screen with the leaf and tick mark"> | <img src="docs/screens/activity.png" width="190" alt="Past decisions grouped by day"> | <img src="docs/screens/delegate.png" width="190" alt="Who approves while you are away"> | <img src="docs/screens/search.png" width="190" alt="Recent searches and browse tiles"> |

</details>

## Dark theme

| Inbox | Review | Approve together | One person at a time |
| :---: | :---: | :---: | :---: |
| <img src="docs/screens/inbox-dark.png" width="190" alt="Inbox in dark theme"> | <img src="docs/screens/expense-dark.png" width="190" alt="Expense report in dark theme"> | <img src="docs/screens/batch-dark.png" width="190" alt="Approve together in dark theme"> | <img src="docs/screens/locked-dark.png" width="190" alt="Locked approval in dark theme"> |

## Colours

| | Name | Hex | Used for |
| :---: | --- | --- | --- |
| <img src="docs/screens/c-blue.svg" width="28" alt=""> | IFF blue | `#0075CF` | Main action, selected tab |
| <img src="docs/screens/c-navy.svg" width="28" alt=""> | Navy | `#00416B` | Header card, tab bar, launch |
| <img src="docs/screens/c-orange.svg" width="28" alt=""> | Orange | `#A84300` | Expenses |
| <img src="docs/screens/c-deep.svg" width="28" alt=""> | Deep blue | `#0063B0` | Changes |
| <img src="docs/screens/c-plum.svg" width="28" alt=""> | Plum | `#8C2F88` | Service requests |

The full light and dark sets are in [`src/theme.css`](src/theme.css). Movement and haptics are listed in [docs/motion.md](docs/motion.md).

## Run it

Needs Node 22 or newer.

```sh
npm install
npm run dev        # http://localhost:5177
```

In a desktop browser, open the device toolbar and pick an iPhone.

| Command | What it does |
| --- | --- |
| `npm test` | Vitest, 22 tests |
| `npm run build` | Typecheck, then a production build in `dist/` |
| `npm run ios` | Build and open the Xcode project (needs a Mac with Xcode) |

<details>
<summary><b>Where things are</b></summary>

| Path | What it holds |
| --- | --- |
| `src/pages/`, `src/components/` | Screens and shared parts |
| `src/theme.css` | Colours. Start here to rebrand |
| `src/app.css`, `src/motion.css` | Layout, glass and movement |
| `src/data.ts` | Sample data and its types |
| `src/lib.ts` | Filters, search and what comes next. Covered by tests |
| `src/locks.ts` | One person at a time: who holds what, and when it is released |
| `src/store.tsx` | App state. Replace its insides with real API calls |
| `ios/` | Xcode project |
| `design/` | Source files of the design canvas. They open in Claude Design, not in a browser |

</details>

## Before a real release

- **Brand**: colours were read from the public iff.com site, not IFF's official guidelines. The leaf and tick is a placeholder for the official logo.
- **Face ID**: simulated. One check covers ready approvals for 5 minutes, and a flagged one always asks again. Agree this with your security team.
- **The lock**: kept in the browser. A server has to own it, and has to refuse decisions from anyone who does not hold the approval.
- **Checks, questions and reminders**: sample data and in-memory state. Nothing is sent, and reminders do not go off.
- **Undo**: a real build should wait for the 5 seconds to pass before it tells Concur or ServiceNow.
- **Bundle ID**: `com.sivaappstudio.signature` is a placeholder.
