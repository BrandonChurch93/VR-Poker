# PAPER b7543: the renderer's counts on rough, the shadow group off, on and back. ONE start, spent. A reading; nothing MET

Written 12:52 AM MT, Dec 13. The lead's ruling B7543 (4), (5). Prints, pushed before this paper: out/find_1.txt (c2a3ecdf7), out/mk_1.out (1e5998249), out/stage_check.out, stage_tip.out, stage_draw.out, stage_back.out, print_rough.json, watch.txt (1146883c8), out/read_1.txt (fbf08bfc0). Words and forecast first: WORDS_b7543.md (f03dbb2fe).
GUARD: no hash, count or name in B7543 differs from my paper.

## 1. Falls and faults, first

- No forecast fell: (C1) to (C9) all HELD. (C8) at its high edge: 2 draws of the scene inside one still.
- Fault, said in the words before any print, not mended: the forecast of ON less OFF was given twice (my paper's line 14 and 45,000; said again 26 and 70,000). Came +15 and +55,306: the paper's first line was the nearer in draws.
- Said: pgrep before the page showed two processes not mine and not touched: the vite of /tmp/wt26 (node 18990) and python 2969 (asi-cli-telemetry flush, the machine's own). Nothing else of mine ran.
- NOT READ: the house's own counter drawlines.mjs (its blob is not in the clone; one line "fatal: bad object" in out/find_1.err). The page's own sum in its info: came empty in my print. So the counts are the renderer's as my counter read them, and the renderer's own numbers after each still, which agree to the one.
- Said: the four shadow maps come as ONE count in the print (three.js draws them in one call). Which map holds which draw: NOT READ.

## 2. What was done

ONE rough page from /tmp/b7419 as kept (lights.ts sha 042b23e8d7dc50d7 before and after; one line off the pair, 1068). The pair's rough heads; Vince's by route, 3,539,896 bytes, sha cf2fda54cd2315dc, read as bytes, not opened. night.first, C6.21, seed 1987, frame 46, tick 92, the seat's eye, 1,080 by 1,080. Drawer cdraw_b7543.mjs 011a0fd8f2031a92; chain 05b1583ad7279d48; reader f0d2a37844be591b. The counter was hung in the page on the renderer's info.update and shadowMap.render before each still and taken off after; no line under src. The clone went to the pair and back to d3a519d4e.

Exit 0. 58 s by the drawer, 60 s by the chain (forecast 58; 42 to 95; bound 112). Shell left 0. Root 1,935 MB before, 1,930 MB least, 1,935 MB after. Memory 4,577 MB before, 3,195 MB least in the watch, 4,568 MB after. /dev/shm 4 MB. Stills: 9da0ca59754e210a, 88500a4f796997e1, 9da0ca59754e210a: b7419's own bytes, so the counter changed no px.

## 3. The counts. MEASURED, one still each, frame 46

| | draws | triangles | in the shadow passes: draws | triangles | outside them: draws | triangles | lights that cast |
|---|---|---|---|---|---|---|---|
| OFF | 66 | 161,008 | 6 | 26,450 | 60 | 134,558 | 1 (the lamp) |
| ON | 81 | 216,314 | 21 | 81,756 | 60 | 134,558 | 4 (the lamp, three top lights) |
| BACK | 66 | 161,008 | 6 | 26,450 | 60 | 134,558 | 1 |
| ON less OFF | +15 | +55,306 | +15 | +55,306 | 0 | 0 | +3 |

- ON over OFF: draws 1.227 times; triangles 1.343 times. All of the more lies in the shadow passes.
- BACK is OFF to the one.
- Inside one still the scene is drawn 2 times; the second draws with no casting light given. By src/capture/api.ts 989 (READ) the page's own sum takes 2 draws and 4 triangles off a frame of one sample as its own; by that line OFF would read 64 and 161,004. STATED by the line; the page's own number NOT READ.
- Held by the renderer (counts, not bytes): shapes 72 at OFF, 74 at ON, 74 at BACK; pictures 122, 128, 128; programs 60, 116, 116. What ON took is not given back at BACK.

## 4. The 9 meshes as the page holds them. MEASURED

| man | head | each eyeball | his three |
|---|---|---|---|
| Sal | 11,709 triangles (6,525 points, 70 shapes) | 428 | 12,565 |
| Vince | 12,646 (7,439; 68) | 408 | 13,462 |
| Donnie | 11,840 (6,785; 57) | 216 | 12,272 |

All 9 together 38,299 triangles (forecast 40,000; 30,000 to 60,000). Meshes in the scene 145; that cast at OFF 19; made to cast at ON 9 more. Sal's head is not culled by sight (the others are).
Of the +55,306 triangles, 38,299 is what the 9 are, once each; 17,007 more than that. Which meshes those are: NOT READ. No cause named.

## 5. Beside the shares of config/showcase.json 1349 to 1366 (STATED there, not measured; counted there at another preset and frame)

The share's sums are 100 draws and 199,100 triangles a rough frame, both passes. This frame: OFF 66 and 161,008, under both. ON 81 and 216,314: under the draws, over the triangles by 17,214. A reading of two numbers side by side; no bar is judged by it and nothing is MET or NOT MET by it.

## 6. The forecast's rows

| row | forecast (low to high) | came | |
|---|---|---|---|
| C1 | OFF draws 90 (55 to 140); triangles 165,000 (100,000 to 240,000) | 66; 161,008 | HELD |
| C2 | ON draws 116 (70 to 185); triangles 235,000 (130,000 to 370,000) | 81; 216,314 | HELD |
| C3 | the paper's line: more draws 14 (8 to 30); triangles 45,000 (20,000 to 120,000) | +15; +55,306 | HELD |
| C3b | said again: more draws 26 (10 to 45); triangles 70,000 (25,000 to 140,000) | +15; +55,306 | HELD |
| C4 | BACK is OFF to the one | 66 and 161,008 both | HELD |
| C5 | all the more lies in the shadow passes | outside 60 and 134,558 at OFF and ON | HELD |
| C6 | Vince's head 12,646; the 9 together 40,000 (30,000 to 60,000) | 12,646; 38,299 | HELD |
| C7 | 9 made to cast; stills b7419's | 9; the same three sha | HELD |
| C8 | draws of the scene in a still 1 (1 to 2) | 2 | HELD at the high edge |
| C9 | 58 s (42 to 95); exit 0; shell 0; root least 1,930; memory least 3,000; /dev/shm 5 MB (3 to 8) | 58 s; 0; 0; 1,930; 3,195; 4 MB | HELD |

## 7. What it still does not read, by name

- The time a frame takes on the headset, the group off or on. No count here is a time.
- The memory held, in bytes: the renderer's counts of shapes, pictures and programs alone were read.
- The parts under the 34 px on a page with film's head.
- Film's head's counts on rough (this page drew the rough heads).
- Which of the four maps holds which draws; which meshes make the 17,007 triangles past the 9.
- Any other frame, preset, seat or take: one frame was read.

## 8. Standing

4 (b) of B7445 on paper, not granted. B588 (1) not moved. A reading; no mend; no cause named; no cost in time MEASURED. Nothing MET. (D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. Limit of 32 not changed. No second start; processes left 0. No line under src. No head's file opened or changed. No film. Neither the group nor film's head is named for rough. No process stopped; /tmp/wt26 and its vite as they are; no tool of mine asks port 4607. No word to another builder or reader. Found, not mended: the list of PAPER_b7445.md; /tmp/b7419 (18 links, kept); the vite of /tmp/wt26. Kept, unpushed: the three stills under /dev/shm/mi/b7543/draw. Nothing placed, offered or laid.
