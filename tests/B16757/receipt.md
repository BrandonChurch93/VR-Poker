# B16757 — same-origin rollback while seated

MEASURED Dec 21, 2026, 09:45:35–10:07:31 MT. No break observed in the
open introduction or on reload. **No late network demand occurred before
reload.** This does not establish that every late asset is available, that a
later hand would work, or that a deployed service can be rolled back.
One start, 1,316.093 seconds, above 18 minutes estimated but below 36-minute cutoff.
The initial 12,200,267,776 bytes free exceeded the 5 GiB reserve plus 1 GiB
projection. No other browser, control run, rebuild, upload of site files or
archive operation. No missing request to investigate with a retention control.

## What ran

One fresh 1024×640 Chromium tab with the stock software launcher, ordinary
desktop timing, root URL with no options. A no-store HTTP server bound to
127.0.0.1 used a single ephemeral port and switched its file root in memory,
not via a navigation. The server verified each response against its selected
inventory. The only page actions were Sit, Backquote to open and close the HUD,
reload, Sit and Backquote. No time advance, forced import, game state change
by script, synthetic failure or service worker setup.

[Elapsed events](events.jsonl), with the ephemeral port redacted, and
[server responses](requests.tsv): sequence, elapsed ms, phase, root,
path, HTTP status, body bytes, SHA-256. Times are process-relative.
Source commit/tree and sorted path-LF-content hashes verified before and after
are in events.jsonl. Both clean [directory copies](https://github.com/BrandonChurch93/VR-Poker/blob/92a92c682aa5f37d7150a04943db6f1d73eb71c4/tests/B16753/receipt.md)
were unchanged.

| Elapsed seconds | Event |
| ---: | --- |
| 10.924 | Active entry index-DOftMSVX.js. 105 unique requests, 76,481,239 body bytes. |
| 24.051 | Desktop seated; page state and game both agree. |
| 24.052 | Root now points to exact 212-file rollback. Loaded page stays 3621e09. |
| 24.108 | HUD visible. [First seated still and metadata](checkpoint.md) at 31.178 s. |
| 1,277.093 | Dialogue advanced to “New guy it is.” Still hand 0, pot $0, player $200. |
| 1,281.601 | Bounded 1,250 s observation after first still ended before ante. No A key, no 02/03 stills. |
| 1,281.662 | HUD closed; same 3621e09 seat, no new requests in 1,257.610 s. Reload. |
| 1,281.682 | Request 106: rollback index.html. |
| 1,294.118 | New entry index-CaPWXlub.js. 105 more unique requests, 76,451,134 body bytes. |
| 1,304.953 | Seated again with new entry and HUD open. |
| 1,312.101 | [Restored still](04-restored.jpg), unedited 1024×640, cece056a0cf90915b5db718778a6035ee3182cf6. |

Restored still blob 2b85852e7f8e6f2908a6dbedb2a41b5fd85a6be2, SHA-256
e24c4ba13bf269ed1ddc3dbaa409653f2aebe5a86ee6efb4859ff40b5c1a7f6f.
Both pictures show the opening greeting, not two different game stages.

## Requests and limits

All 210 responses were HTTP 200. No page error, failed request or outside
page request observed. No service worker script request, controller, registration
or Cache Storage bucket at the recorded observations. Both commits share
src/core/release.ts blob 65b4fd5f96f7c9387aea5acbce83f5d49d1de46b:
siteWorker returns no worker for the play-only build. This is not a test of a
profile carrying an old registration.

Both visits requested audio packs 0, 1, 2, 3, 4, 5 and 7 using the same index.
[Manifest hashes](checkpoint.md) show the only pack-manifest change was commit.
No audio retry or alternate loose-file fetch observed. No forced fallback;
audio fidelity and decoding of every clip not tested.

The [46 newer scripts](https://github.com/BrandonChurch93/VR-Poker/blob/92a92c682aa5f37d7150a04943db6f1d73eb71c4/tests/B16753/delta.tsv)
absent on rollback remain an availability risk if requested. Of those, the
three not seen by the previous ready check were also not requested in this
visit. Static mapping in 3621e09: build-Cebw8WTz.js is the room fallback
(src/scenes/room/index.ts); draw-CM7UYDWt.js is the puppet stand-in
(src/scenes/vince/built/index.ts and Sal's puppet system), not the poker
draw action; viewer-BrtLnsAX.js is the face viewer (src/main.ts).
No ante, later betting, draw, stale fallback request or full hand claimed.
