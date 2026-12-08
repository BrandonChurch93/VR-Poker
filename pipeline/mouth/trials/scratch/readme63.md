
## B2393, B2396: the tongue taken down (Dec 7, 3:50 AM)

The readers of sheet j34's lot 1 took P12 over P10 in all eight pairs (weakly); P10 is dropped (B2396 (1)). Both named a
larger thing the two kinds share: a lit salmon tongue with a hard edge over a flat dark hollow, where the copy of F1
shows no tongue shape. B2396 (3)'s kind (c): at the laugh from the front the tongue's top within 15 lum of the hollow
behind it, its lightest part under 45, no step of 20 lum over 6 px, both tiers.

`ttongue.py <stills' dir> <tier> <view> <face>` is the row (it needs the plain still and the mask's still): TONGUETOP
(the top third of the tongue's px less the hollow's px straight above it), LIGHTEST (99th centile of the tongue's inner
px: those with no px of another part within 2 px) and EDGE (for each column, the tongue's first 3 px less the hollow's
last 3 px, 6 px in all; columns at 20 or more). LIGHTEST first counted every px of the tongue's mask; the px along the
lower teeth are part tooth by the game's smoothing and read 150 and more on a tongue of 44 (163.0 against 63.0 on
P12T1): a slip of the row, mended, both readings said to the lead.

What sets the tongue's lightness on Sal (P12, laugh, front; MEASURED from the piece's colours and the stills):

| | rough | film |
|---|---|---|
| the tongue's own colour, unlit (linear r, g, b; lum) | 0.190, 0.046, 0.051; 78.7 | 0.201, 0.048, 0.054; 80.9 |
| the tier's light on it (the still's linear colour over its own) | x3.33, 2.89, 1.61 | x2.21, 1.49, 0.79 |
| the still (rgb; lum) | 207, 98, 78; 128.5 | 177, 72, 56; 101.5 |
| the light's mouth box | none in merge 31 (x1.00) | none in merge 31 (x1.00) |

Rough's tongue is 27 lum lighter than film's by the tier's light and not by its colour (the colours are 2.2 lum apart).
STATED from the code (src/faces/headcast.ts, src/world/lights.ts), no control drawn: on rough the heads cast nothing
into the lamp's shadow picture and rough adds the felt's lamp bounce and the wrap on heads; on film the heads cast and
each man's top light casts. So "the game casts no shadow inside a mouth", written in fit_mouth.py and above in this
file, holds for rough alone; fit_mouth.py's comments are put right at this commit.

`fit_mouth.py` has a new knob `tongueDown {back, front[, fromMm, toMm]}` (a dict by tier is allowed): the tongue's own
colours times a number running from `back` (the 5th centile of the tongue's z) to `front` (the 95th). The older knob
`tongueShade {from, to, gain[, tint]}` is untouched. The first start of the trial failed on the fit because I had given
the new knob the older one's name (KeyError 'from'); `tt.sh` had gone on after the failed fit and is mended to stop.
Nothing of that start is used.

Trials on Sal's pair of 402ebbc50, one change each (`tt.sh <lot> <tier> <fit json>`: fit, plain stills, the laugh's
mask, the row), the laugh, rough, 0 points through the flesh over 13 faces in each:

| lot | change | blob | front: top less hollow; inner p99; columns at 20+ | seat: the same |
|---|---|---|---|---|
| P12 | as it stands | c8612c5a | +98.4; 156.8; 137 of 137 | +103.2; 160.5; 70 of 70 |
| P12T1 | tongueDown 0.03 to 0.035 alone | c934419a | +16.6; 63.0; 1 | +21.8; 66.7; 56 |
| P12T2 | the tongue's normals turned as the hollow's (oneLight parts 3: 1.0) alone | 156f9373 | +19.2; 53.2; 37 | +20.4; 55.3; 40 |
| P12T3 | P12T2 with tongueDown 0.35 to 0.5 | ceaa4828 | +0.2; 27.9; 0 | +1.0; 29.5; 0 |

P12T1 says colour alone cannot do it: with the tongue's colours at 3 hundredths the still reads rgb 60, 39, 28 (lum
44), a grey-brown that does not pass through the piece's colour (which term of the game's material it is: UNKNOWN,
not read). P12T2 says the turned normals take that away and leave the colour's own share (rgb 89, 22, 17, lum 41.6; the hollow beside it 43, 10, 7).
P12T3 has both and meets the three bars on rough from the front and from the seat.

On film (blob d63100c9, 0 points through the flesh, piece 4,471) P12T3 reads front +2.0; 30.1; 0 and seat +2.6; 31.4; 0
against P12's +71.8; 123.0; 137 of 137 and +74.2; 127.2; 70 of 70: the three bars MET on both tiers, both views. On
rough its tongue reads rgb 47, 10, 7 against the hollow's 43, 10, 7. Kind (c) by its own ruling fails the older tongue
floors (the top third at +20 or more over the dark): the two rows cannot both hold, and B2396's is the later one.

Lot 2's sheet (`j34sheet.py`, which now takes two or three lots: `<lot 1>,<lot 2>[,<lot 3>]`): P12, P12H and P12T3 by
lot in each of eight pairs, sent to the lead with its key at 3:52 AM. P12D (`sal.P12D.json`, H3 with its bottom at
1.30), named in Report 62 as the third kind, was replaced by B2396 before its film was run and is on no sheet.

Vince's tongue (`vtongue.py <glb> <trace json> <trace png>`, rough blob 70dbf49c, laugh, the bench's face view): own
colour linear 0.117, 0.027, 0.027 (lum 60.8); the still's 8,543 px lum 121.1 (rgb 200, 90, 78); the light on it x5.2,
4.3, 3.2; the hollow's shade x1.00. The readers' 183 is from another still (the light's sheet b29: its own camera and
tick, 1,280 x 720); not yet drawn here.

Other tools of this stretch: `rowsum.py <rows' log>` (the rows of `j34rows.sh` in short), `sface.sh` (bar 1 for Sal on
402ebbc50, one draw a tier; written, not yet run), `tmrow.sh`, `chain2.sh` to `chain6.sh` (the orders the jobs ran in).
