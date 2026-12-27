<div align="center">

<img src="public/icon.svg" width="88" alt="Signature app icon">

# Signature

**Every approval in one place.** Expenses, IT changes and service requests, signed off from your phone.

`Ionic React 9` · `Capacitor` · `TypeScript` · `Light and dark`

<img src="docs/screens/demo.gif" width="300" alt="Demo: launch, pull to refresh, open an approval, move to the next one, approve it, then search">

</div>

> This is a UI and UX project. All names, amounts and ticket numbers are made up, and nothing connects to Concur or ServiceNow yet.

## Three kinds of approval

| Expense report | Change request | Service request |
| :---: | :---: | :---: |
| <img src="docs/screens/expense.png" width="240" alt="Expense report with one item over the limit"> | <img src="docs/screens/change.png" width="240" alt="Change request with risk level and a schedule clash"> | <img src="docs/screens/request.png" width="240" alt="Service request for a laptop kit"> |
| Concur. Over-limit items come first. | ServiceNow. Risk, schedule clashes and plans. | ServiceNow. Who it is for, items and dates. |

## The approval flow

| Inbox | Approve | Done | Send back |
| :---: | :---: | :---: | :---: |
| <img src="docs/screens/inbox.png" width="190" alt="Inbox with filters and two approvals due today"> | <img src="docs/screens/approve.png" width="190" alt="Approve sheet with Face ID button"> | <img src="docs/screens/approved.png" width="190" alt="Approved, with Review next"> | <img src="docs/screens/send-back.png" width="190" alt="Send back sheet with a list of reasons"> |

## Faster ways through the list

| Swipe a row | Select several | Search |
| :---: | :---: | :---: |
| <img src="docs/screens/swipe.png" width="240" alt="A row swiped open to show Send back and Approve"> | <img src="docs/screens/select.png" width="240" alt="Two approvals selected, with an Approve 2 button"> | <img src="docs/screens/results.png" width="240" alt="Search results for team, with matches highlighted"> |
| A full swipe approves. | Items with a warning must be opened first. | Finds waiting and decided items. |

<details>
<summary><b>More screens</b>: launch, activity, delegate, search home</summary>

| Launch | Activity | Delegate | Search home |
| :---: | :---: | :---: | :---: |
| <img src="docs/screens/launch.png" width="190" alt="Launch screen with the leaf and tick mark"> | <img src="docs/screens/activity.png" width="190" alt="Past decisions grouped by day"> | <img src="docs/screens/delegate.png" width="190" alt="Who approves while you are away"> | <img src="docs/screens/search.png" width="190" alt="Recent searches and browse tiles"> |

</details>

## Dark theme

| Inbox | Expense | Change | Approve |
| :---: | :---: | :---: | :---: |
| <img src="docs/screens/inbox-dark.png" width="190" alt="Inbox in dark theme"> | <img src="docs/screens/expense-dark.png" width="190" alt="Expense report in dark theme"> | <img src="docs/screens/change-dark.png" width="190" alt="Change request in dark theme"> | <img src="docs/screens/approve-dark.png" width="190" alt="Approve sheet in dark theme"> |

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
| `npm test` | Vitest, 13 tests |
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
| `src/store.tsx` | App state. Replace its insides with real API calls |
| `ios/` | Xcode project |
| `design/` | Source files of the design canvas. They open in Claude Design, not in a browser |

</details>

## Before a real release

- **Brand**: colours were read from the public iff.com site, not IFF's official guidelines. The leaf and tick is a placeholder for the official logo.
- **Face ID**: the button simulates it with a one-second wait.
- **Comments**: text typed in the decision sheet is not stored.
- **Bundle ID**: `com.sivaappstudio.signature` is a placeholder.
