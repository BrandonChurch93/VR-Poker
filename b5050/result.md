# B5050 (3): the fourteenth card job, its reading

Written 7:24 AM MT, Wednesday 9 December 2026. Bars: b5050/question.md, on this branch at 68ca8a54 before the submit (mailed
7:18 AM, submitted 7:18:28 AM, back 7:23:46 AM). ONE submit. App job-vrpoker-fourteen23, ap-OJCjhSUPqlOebMGIzrRfQ3,
call fc-01M9DJSHK1SM8V52ECEAFXREA6. No file of the game touched, no size changed in src, no bar moved.
Every number below MEASURED (read from the job's returned file fourteen23.json) unless marked.

Order: the lead's B5071 (sent 7:21 AM) put two things before this job. It reached me after the submit; the job was not
held back and is read here out of that order.

## The machine and the seconds

Tesla T4, driver 620.70.06, chromium-1255 for all three loads, 4 CPUs, the folder of cc39f475.
**214.8 s on the card** (216.3 with its own cleanup) of 900. The charge: UNKNOWN. Its file on the Volume vrpoker-cardread
was removed by the job at its end (the job's own listing after shows eight older files, none of this job's).

| load | the browser's start line, its drawer flags | drawer's own name | ready | first still | whole load |
|---|---|---|---|---|---|
| eglA | --headless --use-gl=angle --ignore-gpu-blocklist --disable-gpu-vsync --use-angle=gl-egl --enable-gpu | ANGLE (NVIDIA Corporation, Tesla T4/PCIe/SSE2, OpenGL ES 3.2) | 9.02 s | 25.74 s | 40.8 s |
| eglB | the same | the same | 8.47 s | 5.21 s | 17.1 s |
| soft | --enable-unsafe-swiftshader --headless --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --disable-gpu-vsync | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) | 8.64 s | 124.56 s | 136.8 s |

One browser started in each load.

## The bars

**G, the gate: GREEN on both gl-egl loads.** After the first still (px at 0 / at far / between, of 262,144):
eglA and eglB alike: Sal 0 / 157,085 / 105,059; Vince 0 / 206,250 / 55,894; Donnie 0 / 202,656 / 59,488.
soft: Sal 0 / 157,078 / 105,066; Vince 0 / 206,265 / 55,879; Donnie 0 / 202,660 / 59,484.

**N, the drawer's name: holds** (the table above).

**R, the same frame twice: holds.** eglA's three stills and eglB's one: one sha256, ed2c7abe9d52..., 0 px apart.

**D, the difference, eglA's first still against soft's (4,161,600 px), by the numbers I proposed at 7:18 AM: all three
hold. The numbers were mine; whether D is MET is the lead's to rule.**

| | read | my proposed bar |
|---|---|---|
| px apart over 8 | 20,486 (0.4923 %) | at most 41,616 |
| px apart over 32 | 635 (0.0153 %) | at most 4,162 |
| the worst cell of 144, px over 8 | 2,125 of 28,900 (7.353 %), column 8, row 8 | at most 2,890 |

More of the same read: px apart at all 1,471,226; over 64: 96; the most any channel stands apart 173; mean 0.5255.
Box of the px over 8: x 0 to 2719, y 8 to 1529 (the whole picture). Left / middle / right thirds: 5,508 / 12,260 / 2,718.
Of the px over 8 the gl-egl still is darker in 10,066 and lighter in 10,420. Over 32: thirds 41 / 518 / 76, darker 236,
lighter 399. Cells with any px over 8: 126 of 144; over 1 % of the cell: 16; over 10 %: 0.
The grid whole: grid.txt. The eight cells with the most (px, column, row from 1): 2,125 at c8 r8, 1,852 at c6 r3,
1,313 at c7 r8, 1,043 at c4 r3, 1,037 at c7 r5, 1,022 at c7 r4, 863 at c9 r8, 773 at c5 r3.

What stands in those places (I opened data/place.c6-9.r8.png and data/mask.half.png and say only what is there, not how
it looks): in columns 6 to 9 of row 8 the glass ashtray and the small print of the hand list; in columns 4 to 6 of row 3
thin level strokes in the back of the room; a dotted patch in the upper middle right. Why those places differ: UNKNOWN.

**S, a reading: the job's software still is my machine's software still, byte for byte** (sha256 f98754ff7a5c..., 0 px
apart). So D against either is the same read.

## Beside the earlier reads (MEASURED then, the same folder, the same frame)

| pair | px over 8 | px over 32 |
|---|---|---|
| gl-egl at 512, three maps whole, against software at 512 (this job) | 20,486 | 635 |
| Vulkan at 2048, three maps whole, against software at 2048 (tenth job) | 21,492 | 1,640 |
| Vulkan at 512, Vince's map only 0, against software at 512 (tenth job) | 193,899 | 52,876 |
| software at 2048 against software at 512 (my machine) | 1,765 | 0 |

## What this does not say

One frame, one seat, one folder, two loads: it does not say never. A film of many frames on gl-egl: UNKNOWN. Why 20,486
px stand apart over 8 between the two drawers: UNKNOWN. The gate stands by name: no film render on a job's card without
its load's three maps read as not empty.

## Files here

fourteen23.json (the job's whole return), grid.txt, data/tenth.eglA.json.z, tenth.eglB.json.z, tenth.soft.json.z (zlib),
data/eglA.first.png (6,160,128 bytes, the gl-egl still), data/soft.first.png (6,183,670 bytes, the software still),
data/mask.egl-soft.png (2720x1530: black within 8, grey over 8, white over 32, red over 64), data/mask.half.png (the same
at half size), data/place.c6-9.r8.png and data/place.c4-7.r3-4.png (gl-egl above, software in the middle, the mask below).
