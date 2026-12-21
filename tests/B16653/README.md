# B16653 — draw a purchase on the tick Vince gives it back

Base e27a293fcc0c04f83f1c93a389ab872c98a82fac, tree 0bc559a332576b6a4ab6003dc9849e762be1ed36.
Regression dc6088aaea668aa3d4d67bbd3ca08dfa5b370f82 was committed before the change and ran unchanged both times.

On tick 760 the shop stopped listing the item as kept and published its return.
The table still had it away and would not read the message until tick 761.
In both rough and film the production shop scene had zero visible models for the returning hairspray or first die on that tick.

The drawer now uses the return position for that gap only, with a spare slot and one matching away purchase.
The check uses the purchase ledger, the physical member ID and the item's kind, not just the shared order ID.
It rejects ambiguous source or return rows and leaves live table poses, stock cutter and ball handling alone.
The back message has no timestamp; the engine publishes it for one step and the drawer does not cache it.

The test supplies grip, confiscation decision and hand end. It uses real purchase and serve calls, keepStep, shop publication, table acceptance and the production shop scene without a browser.
It checks visible model count, middle and rotation before release, on release (including drawing twice), and after table acceptance.
The dice return separately, 12 ticks apart. This checks scene objects, not pixels, continuous physical movement or headset appearance.

| Start | Estimate / timeout | Growth above 5 GiB | Outcome |
| --- | --- | --- | --- |
| [Setup](setup.log) | 180 / 360 s | 2 GiB | 7.1 s, 15 detached copies verified, exit 0 |
| [Before](red.log) | 120 / 240 s | 512 MiB | 5.8 s, 4 failed and 2 passed, exit 1 |
| [After and controls](combined.log) | 300 / 600 s | 1 GiB | 46.0 s, 85/85 in 13 files, full tsc --noEmit, both exit 0 |

The combined run used the regression commit plus the draw3d.ts edit identified by SHA-256 in the log.
ANSI color and trailing whitespace were removed and the absolute worktree path replaced by a placeholder. No retries.
