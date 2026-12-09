# Trial VT93r (B5328, B5336): the numbers against BARS_n.md as pushed at 4b550c95

Fitted and read 1:55 to 2:01 PM MT, Dec 9 (the tools' own clock prints). ONE fit, rough alone, into /dev/shm: `fit93.sh`, `fit93.out`. Recipe
`../vince.VT93r.json` (VT90L's with hollowShade's top 1.0 -> 2.05 for the rough tier alone), pushed at 1b5b4c4e before the fit. The made file: sha256
23a5219eb39820a7369c045b5ce240e50327f67d6ad63187cbf4c914c676f68c, 3,142,148 B. Nothing is laid, nothing is named. All in the table MEASURED.

| bar | result | the number |
|---|---|---|
| (c0) the control | MET | the unchanged recipe gave ad91a0d7e99d875f7379938c4981c598e092433d44a2c48cfe1772d5a2ce6e7e, byte for byte |
| (g1) differs in COLOR_0 on the hollow's own rows alone, no more rows at the full value | MET | 1 accessor of 87 differs (the head's COLOR_0); the JSON parts the same; pictures differing 0; rows differing 17, all of the hollow's own 43, 0 of the lip loop's copies, 0 outside. Rows of the hollow at the full value in a channel: 2 against 2 (rows 6168 and 6169: red 122 -> 251) |
| (g2) triangles, draws, size | MET | piece 848 (cap 900); 4 draws and 4; 3 materials and 3; 3,142,148 B beside 3,142,148 B |
| (W1) the laugh's peak, share under 35 | MET | 0.0037 against the placed 0.2589 (1 of 272; 87 of 336) |
| (W1) the laugh's peak, share under 70 | MET | 0.6875 against 0.8274 (187; 278) |
| (W1) the laugh's peak, middle luma | **NOT MET** | 40.1548 against the placed 41.4488 (short by 1.2940 levels; 119 px of 272 stand at or over 41.4488 where 136 are needed) |
| (W1) the widest speech | MET | under 35: 0.0012 against 0.1297 (1 of 802; 115 of 887); under 70: 0.7294 against 0.7306 (585; 648): one px from red; middle luma 47.4986 against 42.6614 |
| (W1c) ad91a0d7 drawn again | MET | 157, 189, 29.5 and 388, 586, 35.9: the same as Report 251's print |
| (h1) the lining under the tongue | MET | 38.9 under 88.8; 44.0 under 102.9 |
| (h2) outside the hollow | MET | px differing by more than 2 levels: 228 and 584, all in the mask's box; under half lining 23 and 32 (by part in `w2.out`); with no share of the lining at all: 0 and 0 |
| (h3) the corners at the laugh, as worded again | **NOT MET** | the lining's px with red over 100 in x 604..612 and x 650..658: 10 of 49 and 10 of 56, together 20, against ad91a0d7's 9 and 10, together 19 |
| (d1) the darker part under the upper teeth at the widest speech | **NOT MET** | D = 0.8754 (41.6 over 47.5) against the limit 0.8682 (ad91a0d7's D in this run 0.7363: 26.5 over 36.0); the placed file reads 3.2695 beside, no bar |
| (a) Vince's head's test file | MET | 47 rows; 36 green and 11 red with ad91a0d7 in the rough file's place, 36 and 11 with VT93r; rows green before and not after: 0; first failure lines that differ: 0 (49 s and 50 s) |

The distance to F2's copy (0.38 under 70, 0.28 under 35, middle 107.4; its read is between its two rows only, by the picture alone, another camera and
another light: unlike reads): VT93r reads 0.69, 0.00, 40.2 at the laugh and 0.73, 0.00, 47.5 at the widest speech.

By B5328 (3) and B5336 (3): three bars are NOT MET, so **the kind closes for good: the placed rough pair stands with its W1 line NOT MET by name.** No
sheet is laid and no third number is tried.

The sum before the fit (STATED then; `sum205.out`) against the measure: the laugh's middle luma 38.2 forecast, 40.2 read (2.0 levels off); under 35 at
the laugh 0.1654 forecast, 0.0037 read; (h3) 20 forecast, 20 read; (d1) 0.8622 forecast (met thinly), 0.8754 read (NOT MET). The sum was right on which
way two bars fell and wrong on (d1). `BARS_n.md` and my 1:46 PM mail said the middle luma wants a top of "about 2.4 or over"; `sumtops.out`, read before
the fit, gives 40.94 at 2.4 and 41.86 at 2.45, so the sum's own word was about 2.45: my slip.

SEEN in the stills (stills/mouth1/b5328_vt93r.png at 3417a5de): on VT93r at both poses the hollow is a lighter red than on ad91a0d7; at the widest speech
its top under the upper teeth is a little darker than its middle; the placed file at the laugh shows two near-black corners and a yellow upper row.

## The one note B5336 (3) asks for (words; no build, no draw; reads of files and stills already made)

MEASURED on the two tops (2.05 here, 2.5 on VT92r): not two bars but four pull on this key. Raising the top helps W1's middle luma at the laugh
(40.15 at 2.05, 42.08 at 2.5, against 41.45) and hurts three: (g1)'s last part (2 rows at 2.05, 4 at 2.5, against 2), (h3) (20 and 21 against 19),
(d1) (0.8754 and 0.8977 against 0.8682). At 2.05 two of the three are already NOT MET, so no top on this key meets all.

MEASURED (`rows93.out`): the top acts on 17 of the hollow's own 43 rows. Two of them, rows 6168 and 6169 (the roof's front pair right behind the
upper teeth: y -71.9, z +52.7, x +21.3 and -23.3 mm; stored red 122 on ad91a0d7), are the only ones near the full value: they hold 2.09 times and no
more. Every other lifted row has room for 4 to 14 times. MEASURED (`note93.out`): at the laugh the lining's px rose 1.40 times from top 1.0 to 2.05
(the stored colour in full would give about 1.39) and 1.02 times from 2.05 to 2.5 (in full: about 1.09); 107 of the lining's 211 px rose under 2
percent, while rows 6182 and 6194 to 6199 did rise in full in the file (`g1.out`: 63 -> 157, 18 -> 45). STATED from that, not read by a paint of the
rows: the lining seen at the laugh from seat1 takes its colour chiefly from that front pair, at the ends as much as in the middle.

So, STATED: W1's middle luma at the laugh and (g1)'s last part hang on the same two points' red, and (h3)'s ends hang on them too. A shade (a
multiplier that keeps the hue) by height, by depth or across cannot part them: the height key is this one; a depth or across key would leave the
front pair where it is or lift it, and the laugh's px follow the pair.

The second key that would part (g1) from W1 is a tint and not a shade: the same shade with the front pair's red held under the full value and their
green and blue let go on (luma is 0.72 green): in the recipe, hollowShade top 2.5 with a ceiling a channel, say 250. Those two rows would store
(250, 56, 51), VT92r's (255, 56, 51) less 5 of red. Forecast, each STATED:
- (g1): MET by its letter (2 rows against 2). The two points are then the same paler red VT92r had, which the lead did not rule away under (g1);
  whether a ceiling at 250 is the clip under another name is his to say, not mine.
- (W1) middle luma at the laugh: about 41.9 against 41.4488 (VT92r's 42.08 less the red's 5 levels), MET by under half a level; the last sum missed by
  2.0 levels, so this forecast is no better than a coin's toss.
- (W1) the rest, (h1), (h2), (g2), (c0), (a): as VT92r, MET.
- (h3): 21 against 19, NOT MET (VT92r's count; the ends' red is the same).
- (d1): about 0.90 against 0.8682, NOT MET (VT92r's 0.8977).
So that key parts the first two and leaves (h3) and (d1) red. I know no key on the hollow's present 43 points that meets (h3) and W1's middle luma at
the laugh together: the ends and the middle of the laugh's opening are painted by the same two points (UNKNOWN whether a paint of the rows would show
otherwise; it was not read). What could part them is not a key: more points in the roof's front, so that the middle may rise where the ends do
not (848 triangles of 900 now), which is a change in the piece and not mine to start (B5328 (3): the kind closes).

Tools and prints here: `g1.py`, `g1_93.out`; `chain93.sh`, `drawlit93.sh`, `chain93.out` (six draws, 28 to 31 s each, 1:55 to 1:58 PM, one at a time);
`mask93.sh`, `mask93.out` (the made file's one-sided masks are ad91a0d7's px for px); `w2.py`, `w2.out`; `gate93.sh`, `gate93.out`; `pic93.py`;
`rows93.py`, `rows93.out`; `note93.py`, `note93.out`; `sumtops.out`; the fit's report `vince.rough.VT93r.report.json`.
The made file is off this machine as carried/mouth1/VT93r/ on agent/mouth-inside-carried at 34c346c0826083705c10145f9466ee35304cad61 (a trial's file:
NOT carried, not named, not offered). Cleared by name before the fit: /dev/shm/mi/lit/placed_ns and /dev/shm/mi/lit/fitted_ns (3 MB each); after it
the control's glb /dev/shm/mi/vt93/ctl/vince-head.rough.glb (3 MB). Root 415 MB before the fit and after the gate; /dev/shm 3,193 MB before the fit,
3,179 MB after the gate. Every file of the fit and the draws stood on /dev/shm.
