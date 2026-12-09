# Trial VT92r (B5288 (3), B5308 (3)): the numbers against BARS_m.md as pushed at 6149ee2c

Fitted and read 1:25 to 1:32 PM MT, Dec 9 (by the tools' own clock prints; this line first said 1:33, written without a read). ONE fit, rough alone, into /dev/shm: `fit92.sh`, `fit92.out`. Recipe `../vince.VT92r.json`
(VT90L's with hollowShade's top 1.0 -> 2.5 for the rough tier alone), pushed at 0f955c68 before the fit. The made file: sha256
6331d24e64845ed0036c2b22da3f4b8ad3bfcb57c69e688c365231bdb7b578a6, 3,142,148 B. Nothing is laid, nothing is named. All below MEASURED.

| bar | result | the number |
|---|---|---|
| (c0) the control | MET | the unchanged recipe gave ad91a0d7e99d875f7379938c4981c598e092433d44a2c48cfe1772d5a2ce6e7e, byte for byte |
| (g1) differs in COLOR_0 on the hollow's own rows alone | its first part MET, its last part NOT MET | 1 accessor of 87 differs (the head's COLOR_0); the JSON parts the same; pictures differing 0; rows differing 19, all of the hollow's own 43, 0 of the lip loop's copies, 0 outside. Rows of the hollow at the full value in a channel: 4 against 2 on ad91a0d7 (rows 6168 and 6169, red 122 -> 255: 2.5 times 122 does not fit in 255, so those two points are stored (255, 56, 51), redder in share than the rest) |
| (g2) triangles, draws, size | MET | piece 848 (cap 900); 4 draws and 4; 3 materials and 3; 3,142,148 B beside 3,142,148 B |
| (W1) the laugh's peak | MET | under 35: 0.0000 against the placed 0.2589 (0 of 272; 87 of 336); under 70: 0.6838 against 0.8274 (186; 278); middle luma 42.0774 against 41.4488 |
| (W1) the widest speech | MET | under 35: 0.0012 against 0.1297 (1 of 802; 115 of 887); under 70: 0.7294 against 0.7306 (585; 648): one px from red; middle luma 49.7060 against 42.6614 |
| (W1c) ad91a0d7 drawn again | MET | 157, 189, 29.5 and 388, 586, 35.9: the same as Report 251's print |
| (h1) the lining under the tongue | MET | 39.4 under 88.8; 47.1 under 102.9 |
| (h2) outside the hollow | MET | px differing by more than 2 levels: 233 and 587, all in the mask's box; under half lining 27 and 34 (by part in `w1.out`); with no share of the lining at all: 0 and 0 |
| (h3) the corners at the laugh | MET by its number, and the number measures nothing | 105 against 105: every px of the lining has red over 50 on both files (211 of 211). The bar as I worded it cannot tell the two files apart at this camera; my slip in the wording, said here and not mended after the build |
| (a) Vince's head's test file | MET | 47 rows; 36 green and 11 red with ad91a0d7 in the rough file's place, 36 and 11 with VT92r; rows green before and not after: 0; first failure lines that differ: 0 |

The distance to F2's copy (0.38 under 70, 0.28 under 35, middle 107.4; its read is between its two rows only, by the picture alone, another camera and
another light: unlike reads): VT92r reads 0.68, 0.00, 42.1 at the laugh and 0.73, 0.00, 49.7 at the widest speech.

By B5308 (4): a bar is NOT MET ((g1)'s last part, 4 against 2), so the numbers go to the lead and I stop; no sheet, no second number.

Read after the build, no bar (`corners.out`): the lining's lit middle colour at the laugh went from (76, 16, 11) and (74, 15, 10) in the two ends to
(96, 23, 16) in both, and from (74, 15, 10) to (104, 26, 19) between them; px of the lining with red over 100: 19 -> 21 in the two ends, 27 -> 74
between them.

SEEN in the stills (stills/mouth1/b5308_vt92r.png): on VT92r at the widest speech the hollow is one red from its top to the tongue, with no darker part
under the upper teeth; at the laugh the red between the rows is lighter than on ad91a0d7. The placed file at the laugh shows two near-black corners.

Tools and prints here: `g1.py`, `g1.out`; `chain92.sh`, `drawlit92.sh`, `chain92.out` (six draws, 29 to 33 s each, 1:27 to 1:30 PM); `mask92.sh`,
`mask92.out` (the made file's one-sided masks are ad91a0d7's px for px); `w1.py`, `w1.out`; `gate92.sh`, `gate92.out`; the fit's report
`vince.rough.VT92r.report.json`. The head's builder's read tool (scratch/vince_head_second-tools 7007b60b, d42f18f6) is used from a copy and not committed.
The made file is off this machine as carried/mouth1/VT92r/ on agent/mouth-inside-carried at cde934107d400a2d5898f068f3602b9e174e96c3 (a trial's file: NOT carried, not named, not offered).
Root 416 MB before and after; /dev/shm 3,203 MB before the fit, 3,190 MB after the gate.
