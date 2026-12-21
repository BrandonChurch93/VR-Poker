# B16757 — same-origin seated visit, checkpoint

MEASURED Dec 21, 2026 MT. Start 1, 09:45:35, estimate 18 minutes,
hard limit 36. No prior seated-switch start found for this pair.
Fresh software Chromium 159.0.8154.6, one 1024×640 desktop tab, plain
loopback root on a single port. No URL parameters, injected input state,
forced imports, clock stepping, host action, service-worker edits or rebuild.
Independent directory copies from [B16753](https://github.com/BrandonChurch93/VR-Poker/blob/92a92c682aa5f37d7150a04943db6f1d73eb71c4/tests/B16753/receipt.md).

[Unedited seated view](01-seated.jpg), elapsed 31.178 s, Git blob
bf32c186cd4562dd02d108c839eac20667114ea8, SHA-256
9128357f423c79861e2899662b77724feb1a2bf503c62723e3b0526b2776f183.
The running page is development 3621e09e0629250c6bf2147fc239e8b9a985725f,
entry assets/index-DOftMSVX.js. Sit confirmed at 24.051 s; server root then
switched at 24.052 s to the 212-file cece056a0cf90915b5db718778a6035ee3182cf6
directory without navigating. Backquote opened the actual HUD at 24.108 s.
Document and old script remained loaded. No controller, registrations or cache
buckets at that observation. Dialogue progressed through 439.075 s with
the server request count still 105. This is not a new cece session, an ante
result, proof of every late import, or a service-worker upgrade.

Active and restored packs/manifest.json differ only at commit (3621e09 vs
cece056). Their SHA-256 values respectively:
689d2909e8534ef695b49b1eb4baaf17859fa820e6c6c15a562807e6b94752a1
and c0eac779ab4d9cee39ec89049bb3d959de3b06e67d120bca9b8928b76e3db3ed.
Both reference packs/audio-index.1ed9ac90.json and the same 21 audio pack
paths. Both audio/manifest.json files hash to
a3f956b757f518b5709b19b86012c87a32dc8f4775312d209b027da8f14cfe75.
