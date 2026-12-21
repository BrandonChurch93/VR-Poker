# B15137 · Quarters purchase — diagnostic only

**Red: two ordinary dialogue words overlap.** Clean K 12ae87145f6eddabe405728a8561f56d80172ce5, tree 5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf. One unmodified take and one capture. No replacement audio, cuts, retime or second render. No aesthetic or listening judgment.

## Reproduction

~~~sh
node tools/phase6takes.mjs --shot quarters-bought --check-sound --out out/work/B15137
node tools/clip.mjs --take out/work/B15137/phase6.quarters-bought.s1987.take.json --view eyes --from 0 --seconds 24 --tier rough --format 640x360 --shipped --captions --chunk 15 --attached --name B15137-quarters
~~~

Job 30384: estimate/cap 50/100 s, exit 0 in 12.731 s. Take SHA-256 bdd17577a01e10ba7373c46ef0425eb9c426127505238394e06ed51f21c2a707, 1768 ticks, 32/32 shipped. Purchase 1136, served 1137; not a hold, use or return demonstration. Job 98748: 860/1720 s, exit 0 in 984.992 s. 48 chunks. Source take retained locally; the command regenerates it.

## Output and timing

Unmodified MP4 7,919,000 bytes, SHA-256 4043cba0824cb46b76e3af34c3775f16b2af20f38c781819db1fb60f4818d707. Probe: H.264 yuv420p 640×360, 30 fps, 720 frames, 24.000 s; stereo AAC 48 kHz, 24.000 s. Shipped mix 63 plays, no skips; AAC readback −17.86 LUFS, −2.551 dBTP. Only the checkout prefix was stripped from the clip record (original record SHA-256 4425c665156d9f3097fba2c365a48823b5f998eeac82489b165db05a9a217c65). JPEGs selected by zero-based frame number from the encoded file: 000 first, 568 buy tick, 600 after service during G3.11, 719 last.

timing.json lists take.sound line entries, plus absolute sound and word intervals from public/audio/manifest.json (play tick + 60 × seconds; unit rate, zero offset). Shipped indicates membership of the mixer file list, not playback inside the cut. Five starts in [0,1440); A1.11 at 1752 is outside. A1.10 ends its last word at 1424.2 and its sound at 1435.6.

Donnie E3.04 “seat.” spans [96.84,113.82], Sal G1.01 “House” [105.6,117.6]. The intersection is 8.22 ticks, **137 ms**. The full sound intervals overlap 18.6 ticks, 310 ms. Separate line keys and no cancelling stop. Both script rows land “right away,” neither marked as a cut-in or under another line (script/lines.json:11624–11640,12821–12837; kit/11-TALK.md:90–95,213). G1.01 and A1.01 also intersect by 0.4 tick at the sound boundary but not in their word intervals. This is timing evidence, not a passing dialogue gate.
