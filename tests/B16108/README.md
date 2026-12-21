# W top-level instructions and dial click

The [guide](guideW.jpg) showed the normal “In a headset” paragraph, including the controller and tracked-hand instructions and the mouse fallback if a session is refused. Neither the private-frame restriction nor the public-frame redirect appeared in that section. This is the top-level branch only. A guest could sit and raise the wrist. **Help was not visible in the post-click samples.** The server-side byte comparison succeeded; an independent client-side digest was unavailable.

## One fresh guest window

The sandbox had no Incognito window at the start. Ctrl+Shift+N created a new empty Incognito window in the existing Chrome, not a new OS profile. The only navigation was to the loopback root, without parameters. The [guide tree](guide.txt) and [two full paragraphs](guide.json) came from the opened How to play dialog. Other headings in guide.json have empty body fields by selection. The headset paragraph starts “Sit down, then use your hands or controllers.” It ends “If the browser refuses the session, play on the page with a mouse.”

The preceding section offers W to raise the watch and a click on the face to open Help. Close returned to the enabled Sit down button. After one Sit click, [“There he is!”](seatW.jpg) appeared with a speaker glyph on the tab. That is browser-reported activity only, not a recording or listening result. The source, audibility and intelligibility are unknown.

One W press with empty hands [raised the wrist](watchW.jpg). One left pointer click on the visible dial at (889, 548) in the browser tool's screenshot space returned an acknowledgement and the canvas was focused. No H, background switch, simulator control, app state read or forced flow. The [final view](finalW.jpg), requested 28.357 s after click acknowledgement, shows “Guys, this is my buddy I was telling you about.” The dial is still up, with no visible Help panel. Neither of two earlier post-click samples showed a panel. This does not establish delivery inside the game, why the panel was absent, or what happened between samples. No retry.

[Events](visit.ndjson) give Unix milliseconds bracketing tool calls, not precise in-game event times. Window 16777246 alone was captured at 1704 × 863. The four retained JPEGs are proportional 1280 × 648 Lanczos copies at quality 95, 4:4:4. No cropping or overlays. The separate copy group 19876 ran 0.465 s, exit 0, estimate 10 s and cap 19 s, free bytes 13,588,996,096.

## What was delivered

[W](https://github.com/BrandonChurch93/VR-Poker/commit/6a079079debe33207f3134b72289507f734b856f) was clean before and after. Both stock site seals were 991b60be6d846af5c78e7a1c0a2c39a8093b0f549bbc3c726245732c8a556faa (128 files, 143,896,702 bytes). The [loopback runner](host.mjs) used the existing dist only. It observed the stock server's final response buffers, forwarded them unchanged, and logged on response finish. All 102 unique responses were status 200, 78,142,898 bytes total, no missing paths. The [host log](host.ndjson) gives the actual server SHA256 and byte count of every body, each matching [W.tsv](../B16090/W.tsv). The [browser navigation and resource records](transfers.ndjson) have the same multiset of paths and sizes after mapping / to index.html. All browser decoded and encoded lengths agreed.

| Asset | Bytes | Server SHA256 |
|---|---:|---|
| index.html | 9,715 | d25a0f53844742a337bc00a19a6cff4f3861c4e1ac66a3b568e06ded65a0788e |
| assets/index-BsFG5cd2.js | 1,042,628 | 19ee195e26820511681c3d56a4a0195efcd3a972803689f901e3efac75c8262e |

The nine audio resources (30,107,987 bytes) were audio/manifest.json, the audio pack index and packs 0–6. Body sizes do not independently certify client hashes. The resource tree listed only two images, and Page.getResourceContent for the document and entry returned [“Agent is not enabled”](client.json). The [tool-side digest helper](resource.js) received no response bodies. No additional fetches, interception, page scripts, cache changes or attempts to enable a debugger were made. Audio assets were verified by outgoing digests and browser lengths, not claimed as independently hashed client buffers.

21 December 2026 UTC. From W: `node ../receipt-W/tests/B16108/host.mjs`. Loopback 127.0.0.1:40483 ready 09:42:26.743, closed 09:44:45.810 after confirming the private window gone. PID/PGID 19556, estimate 150 s, group SIGKILL deadline 295 s, wall 139.435 s including seals, exit 0. Managed Chrome was separate. Free before 13,591,420,928 bytes. No rebuild, deployment, headset or live-address check.
