# Phase 7 join probes (test-only)

Scratch tools from the one-hand working preview on C `60f96dcea` (Dec 16, 2026). None of them is a gate, none
draws a judged picture, and none is called by `tools/gate.mjs`. They are kept so the same join and the same
readings can be repeated on the gameplay candidate. Every one reads its inputs and writes under `out/work/`.

## The hand that was drawn

Take: `node tools/phase7take.mjs --seed 1987` (real player hands, no made-up events), 8,700 ticks at 60 a second
= 145 s = 4,350 frames at 30; sha256 `7459c5894f0d603749491e00d85c181b963311a972acac0f1d21ce86a59d57fc`.

| What | Seconds |
| --- | --- |
| Ante and banter (lighter, peanut) | 0 to 46.6 |
| Deal and first betting | 46.6 to 68.6 |
| Draw and second betting | 68.6 to 110.8 |
| Showdown | 110.8 to 116.3 |
| Pot | 116.3 to 120.8 |
| Hand ends | 120.8 (tick 7,246, frame 3623) |
| Card bought, extinguisher bought and used on Sal | 120.8 to 128.1 |
| Hand 2's ante begins | 128.1 |

## The quarters and the join

Each quarter is one `tools/clip.mjs --take FILE --from F --seconds S --view eyes --tier rough --captions
--shipped --name p7-qN` run, drawn alone, in pieces of 15 frames. A quarter draws 3 frames past the next
quarter's first frame, so every seam has 3 frames drawn twice to compare.

| Quarter | Drawn | Kept in the join |
| --- | --- | --- |
| Q1 | 0 to 1052 (35.1 s) | 0 to 1049 |
| Q2 | 1050 to 2102 (35.1 s) | 1050 to 2099 |
| Q3 | 2100 to 3152 (35.1 s) | 2100 to 3149 |
| Q4 | 3150 to 4349 (40 s) | 3150 to 4349 |

The kept length, 1,050, is a multiple of the piece (15), so each cut falls on a key frame and the pictures are
stream-copied with no re-encode. The sound of the joined file is one mix of the whole take; a quarter's own
sound is not used.

## The files

| File | What it does | Run |
| --- | --- | --- |
| `wholemix.mjs` | One mix of the whole take, with the calls `tools/clip.mjs` makes for a clip's stretch | `node tools/probes/p7join/wholemix.mjs TAKE.json` |
| `join.sh` | Copy-trims each quarter, joins them, lays the mix under, then compares every decoded frame of the joined file with its quarter's (framemd5) | `bash join.sh OUT.mp4 WHOLE.wav Q1.mp4:1050 Q2.mp4:1050 Q3.mp4:1050 Q4.mp4:1200` |
| `seamcheck.py` | One seam, decoded RGB: the 3 frames drawn twice compared (PSNR), the step across the cut against the steps beside it and against the first quarter's own step over the same instant, and the joined file's frames each side of the cut against their quarters, pixel for pixel | `python3 seamcheck.py A.mp4 B.mp4 1050 OUT.mp4 CUT` |
| `assemble.sh` | The whole of it for four quarters: sources and hashes, join, three seams, bounds and timing, the sound read back against the mix, the record | `bash assemble.sh Q1.mp4 Q2.mp4 Q3.mp4 Q4.mp4` |
| `joinrecord.py` | The joined file's record: `what: "join"`, its parts and their records' hashes. It is not a clip's record | called by `assemble.sh` |
| `grab.sh` | Copies a piece's drawn PNGs while they exist (the clip deletes them once coded): the proof frames at a seam | `bash grab.sh CLIPDIR chunk-0070 OUTDIR 2100 3` |
| `next.sh`, `q2check.sh` | Wait for a quarter to end, read it (frames, drawn alone, take, hashes, clean tree, disk), and only then begin the next | as written, for this hand |
| `tierstill.mjs` | The same frames of a take at a named tier by the page's own `still()`, each timed | `node tierstill.mjs SITE TAKE.json OUTDIR preview 296,1050` |
| `tierdiff.py` | Two PNGs of one frame, decoded RGB, compared; optional side by side | `python3 tierdiff.py A.png B.png [OUT.jpg]` |
| `gagwhy.ts` | Why a gag's presses are not taken or its event not raised, tick by tick (`OWN=1`: the gag's own preset) | `npx tsx tools/probes/p7join/gagwhy.ts buy.short` |
| `four.md` | The four addresses that did not play on C, for `npx tsx tools/lib/gate-plays.ts --file tools/probes/p7join/four.md` (18 s) | |
| `static.mjs` | The kept-file, FILMING and README lines of gate 3, read alone | `node tools/probes/p7join/static.mjs` |
| `takecheck.py` | Reads one take: lines against their files' lengths, lines one over another, lines cut by the take's ends, gag ticks, the card's redraw ticks, what crosses each cut; exit 1 on a line off its file, over another, or cut by the end | `python3 tools/probes/p7join/takecheck.py TAKE.json public/audio/manifest.json 1320,2640,3960` |
| `cleanseam.py` | The joined file's frames on both sides of every cut against PNGs of the same frames drawn from a clean tree (decoded RGB, PSNR) | `python3 tools/probes/p7join/cleanseam.py JOINED.mp4 CLEANDIR 1050 2100 3150` |
| `redraw.mjs` | Draws the named frames of a take in one page, in the order given, and hashes each PNG; exit 1 when a frame drawn again gives another picture (`CARD=each` reads the house card after every draw) | `node tools/probes/p7join/redraw.mjs SITE TAKE.json OUTDIR rough 2100,1050,2100,1050` |
| `ctxstate.mjs` | The house card's 2D context after each draw; `OPS=1` records every canvas call and compares the draws item for item | `node tools/probes/p7join/ctxstate.mjs SITE TAKE.json rough 2100,1050,2100` |
| `rule.mjs` | The card's rule drawn alone on a blank page, twice: it does not show the redrawn look (the cause is not in the stroke alone) | `node tools/probes/p7join/rule.mjs` |

## How a seam is read

A cut is clean when the step across it is about the first quarter's own step over the same instant, and the
3 frames drawn twice agree. Frames alternate small and large steps in this hand (a tick pair of the men's
stepped motion), so the cut's step is not compared with its neighbour alone. A false seam (two quarters that do
not follow one another) reads about 14 to 16 dB on the frames drawn twice and a step 3.9 to 7.4 times the
largest beside it: the check fails it.

## What the join measured (C, rough, a working preview and not a gate)

Joined file: 4,350 frames, 145.000 s, sha256 `ccabb88fad460281af99f751b30a61262742a72eee5c399447caaad3b13e0795`.
Every decoded frame equals its quarter's; 0 uneven steps. The frames drawn twice at the three cuts agree at
38.7 to 39.3 dB (two encodes of one picture); the step across each cut is 0.96 to 1.06 of the steps beside it.
Against PNGs drawn from a clean tree, both sides of every cut read 36.9 to 37.5 dB. The sound read back from
the file lies 0 samples off the mix (correlation 0.997 to 0.999), -18.8 LUFS, 128 samples longer than the
pictures. Two quarters' records say `drawnAlone: false` and two say `+changes`: the join is not clean proof.

## A frame drawn again gave another picture (found, fixed on a branch)

Frames 2100 and 3150 differed between quarters in 120 of 921,600 pixels (largest 2 of 255, PSNR 90.48 dB), on
the lower edge of the house card. It is not the machine: it is the order of drawing. The same page gives frame
2100 one picture when it is the first frame drawn and another after frame 1050
(`redraw.mjs ... 2100,1050,2100,1050` fails). The pixels are the crimson rule under the card's grid
(`src/shop/draw3d.ts`). The page makes the same 829 canvas calls on every draw; the browser lays that stroke
differently on a canvas's first drawing than on a later one, and one `getImageData` of the card moves the
canvas to a third look (1,460 pixels, up to 14 levels). The card is drawn again when the player's dollars
change (200 at frame 1050, 190 at 2100). Fix: `8e998ede2` on `agent/gates-card-pen-redraw` (the card's pen
asked for with `willReadFrequently` every time); with it both orders pass.

## The take's talk was timed without the sound's list

`tools/phase7take.mjs` on C made the night with no list read (`src/sound/testing/listread.ts`): 0 of the 40
lines last their file's ticks, all last the silent length. The mix lays the real files at the take's ticks, so
E2.05 (world 236 ticks, file 315) ran over A6.23. The sound's builder owns the cure.

## The re-timed take (sound's 340b5e621), read with `takecheck.py`

Seed 1987, 9,360 ticks, sha256 `ffaaa6aaf325c32be548fc0436ed1a81abf34d721c5c8b1bf306bcd5fcf1de59`, the same on two
machines. 40 of 40 lines last their files' ticks, 0 one over another, 1 cut by the take's end (G4.22 needs 1.20 s
more: the take tool does not wait for the talk). The old take 7459c589 fails the same reading (39 lines off their
files, A6.23 wholly under E2.05): the check can fail. Rough 1280x720 draws at 3.9 s a frame alone (5 warm
frames); two processes on 4 cores draw 6.8 s a frame each.
