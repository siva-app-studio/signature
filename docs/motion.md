# Motion and haptics

Movement follows the finger and settles with a spring. Haptics confirm a decision and never decorate one. With Reduce Motion on, screens change without movement and the haptics stay.

| Action | What moves | Built with | Haptic |
| --- | --- | --- | --- |
| Launch | The mark draws, fills, then opens into the inbox | `Splash.tsx` | None |
| Pull to refresh | The mark follows the finger, runs while loading, then fills | `Refresh.tsx` on `ion-refresher` | Light, when it will load |
| Open an approval | Slides in over the inbox, which moves back | Ionic iOS transition | None |
| Go back | The same move reversed, or swipe from the left edge | Ionic iOS transition | None |
| Previous or next | Content moves up or down, buttons hold still | `transitions.ts` | None |
| Switch tab | Capsule slides, icon bounces, the screen swaps at once | `motion.css` | Light |
| Open search | The round button widens into the field | `motion.css` | Light |
| Swipe a row | Follows the finger, a full swipe approves | `ion-item-sliding` | Success, after Face ID |
| Open a sheet | Springs up, drag down to close | `ion-modal` with breakpoints | None |
| Face ID | A capsule grows from the top edge, then shows a tick | `FaceId.tsx` | None |
| Approve | The tick draws, or the next approval slides up in a review | `DecisionSheet.tsx`, `transitions.ts` | Success |
| Tap a locked row | The lock sheet springs up | `Locked.tsx` | Warning |
| Send back or reject | The result icon pops in | `DecisionSheet.tsx` | Warning |
| Clear a row | The row collapses, then the toast rises | `motion.css` | Success |

| Token | Value | Used for |
| --- | --- | --- |
| `--spring` | `cubic-bezier(0.3, 1.5, 0.5, 1)` | Button presses, ticks |
| `--push` | `cubic-bezier(0.32, 0.72, 0, 1)` | Screens, sheets, collapsing rows |
