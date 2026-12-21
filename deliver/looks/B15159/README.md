# Table Test 46 — delivery, right-hand grip and road flare

Dec 20 2026, Mountain time. Clean K 12ae87145f6eddabe405728a8561f56d80172ce5, tree 5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf. Job 70947, 19:07:55–19:20:05, 11 GiB free at start, 935/1870 seconds estimate/cap. One original eye-view draw, not a complete purchase or expiration. No cuts or retiming. Scripted hand controls, not headset footage. No paid calls or new audio.

    node tools/clip.mjs --take ../K-list-15150/list.flare-strike.s1987.take.json --view eyes --from 570 --seconds 18 --tier rough --format 640x360 --shipped --captions --chunk 15 --attached --name B15159-flare

## Proof

Separate B15150 stock capture, seed 1987, not continuous with B15135. Helper cc9d88be loaded the shipping list through the same module instance before building the take. First launch 63902 18:59:22–25 stopped importing an absent sparse dependency before recording. After restoring K inputs, 85327 18:59:43–59 recorded once. 635/657 lines timed, 597 word rows retained. Receipt and compressed take at 4c20d7869c3bd3af3a6da5452548fd774889231e deliver/looks/B15150/list.*; receipt blob 4bb9e18f94747f47f8057e903b0f2693a074b73f; gzip blob 67ec3a0049928cae3fac45ab8565afbbfcaaa8de. Expanded SHA256 754f314e2e1eeaff9b650dbceb6875cc95b4f4950e6a8ee29c7fc3718e80bb2e. Raw capture includes a truncated unrelated D5.08 at 3353–3500 beyond take end 3370. It is not in this movie.

MP4 SHA256 e9c9833898bac33951084a82a53b7373e6881a0156e1de256c8330081d23febe (5,392,637 bytes). Original record SHA256 9c04f46bf5f5010cb6bd48c717f95b7e7592d7f59f823c8b4e758279fefaf5ca. ffprobe counted 540 H.264 yuv420p frames, 640×360 at 30 fps. Both tracks start at zero and end at 18.000s. Stereo AAC 48 kHz: 864,000 presented samples/channel. Raw AAC decoding returns 256 extra padding samples per channel. Mono correlation against the 864,000-sample cropped WAV peaks at zero samples lag for opening second, complete presented range and closing second (r 0.99896, 0.99854, 0.99906). No listening claim.

Full take mixer statistics (2,696,000 samples/channel, 40 shipped files, 100 plays, 0 missing) are not the length of the movie. Stock tools/mix.mjs renders the whole take first, then slices samples [912000,1776000) with normal edge fades. No stand-ins. 540 mouth frames. All 314 logged word rows match tick = 2 × source frame. First–last caption plates by source frame: G4.12 744–845, A1.11 847–914, G4.13 919–995, G4.14 1024–1076. All logged plate boxes fully in bounds. Not a guarantee of readability or of every face being visible.

## Marks

Source frames [570,1110), ticks [1140,2220). Payment $20 at tick 652 and recovery at 3280 are outside. A1.10 file ended 1095.8. Delivery 1184, settled right grip 1406, strike and sound 1480, posted 1481. The same speaker finishes before the next key; no active speech or word intersections. Times below are absolute ticks at 60 Hz.

| Speaker | Line | Start | Last word ends | File ends |
|---|---|---:|---:|---:|
| Sal | G4.12 | 1481 | 1683.8 | 1691 |
| Sal | A1.11 | 1691 | 1819.34 | 1829 |
| Donnie | G4.13 | 1829 | 1974.74 | 1990.4 |
| Vince | G4.14 | 2035 | 2135.08 | 2153.2 |

Tail after Vince’s file: 66.8 ticks. The burn continues at out. The middle Sal line is a game prompt, not a fourth flare response.

Contact is 1206×908, reading order local frames 0, 40, 133, 170, 181, 204, 260, 302, 371, 410, 478, 539. Four 640×360 JPGs use local indices: 170 (source 740, tick 1480, hand at strike before glow), 181 (751, 1502, flare light and Sal), 371 (941, 1882, Donnie), 478 (1048, 2096, Vince). The sleeve and hand hide part of the device; the light washes out part of the white shirt. The view cuts off portions of the side faces; a speaker plate does not establish that the speaker's face is fully in view.
