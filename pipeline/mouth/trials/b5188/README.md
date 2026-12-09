# B5188 (3): the refit of the carried recipe (VT90L's) over Vince's new film head. Scratch fits and reads; nothing laid, nothing named

Written 11:15 AM MT, Dec 9, 2026 (clock read). Bars: `BARS_k.md` (pushed as b206fe0d before any fit). Every number here is MEASURED unless marked.

## The fits

| form | recipe | over | film file | rough file |
|---|---|---|---|---|
| VT90R, closing off | `../vince.VT90R.json` = `../vince.VT90L.json` + film.closeRestLips false | film ce2108cb (agent/head-vince 7a0b7d32), rough b8de1b3f | sha256 785e70658e24fb9282fb840a733567675e54112c4c642151992f0ec44ae1c053, blob 1cc48a3a, 8,458,088 B | sha256 ad91a0d7e99d…, VT90L's byte for byte |
| VT90Rc, closing on | `../vince.VT90L.json` as it stands | the same film head | the same file byte for byte (785e7065…) | not fitted again |

The closing on reads 892 columns, 0 with a slit, moves 0 skin points and touches 0 rows of jawOpen (`vince.VT90Rc.film.report.json`): over his file there
is nothing for it to close. The two forms are ONE file. The lead's B5222 (1): "The form is that one file and no other fit is run."

## (a) and (b)

| bar | number | |
|---|---|---|
| (a) line 1018's row, film, on 7a0b7d32 (pin files 6f63c349 / fdb72406, as placed) | RED, 27 points where no pinned point stands | NOT MET |
| (a) the same row, the same file, pin files of agent/head-vince-pins-placed 18e624e4 (96fd21dc / b8fcc31c) | green, 0 points; held 22,155, moving otherwise 0; the mend names no shape | reads 0 (B5222 (2): the tree (a) is read on is this one, then the tip he names) |
| (b) skin rows of the fitted film file over 0.01 mm from every point of ce2108cb at rest | 0 (`lips27.vt90R.json`) | MET |

Why 27 on the placed tree (from his two files alone): the placed shape_pins.points.json names film blob 72111dd2 (pair n's) and holds pair n's rest
places; his own unfitted ce2108cb has 29 skin points over 0.01 mm from every pinned point (greatest 0.3617 mm), pair n's film 0; the fit takes 2 of the
29 out. His word (10:50 AM): "It is my miss ... The 27 are my file's doing, not your fit's". Rows of the whole file under the three reads:
`line1018.rows.txt` (47 rows; as laid 40 green, 7 red; fitted on the placed pins 39 / 8; fitted on the new pins 40 / 7, the same 7 as laid: the toothpick
rows on film and rough and film's "at rest none of the mouth's light parts shows between the lips").

## (c), against VT90L over pair n (the base)

| bar | number | |
|---|---|---|
| (F1) piece's rows: COLOR_0, _PART, triangles the same; as many rows | 0 differ; 24,524 rows, 2,369 of the piece, 43,171 triangles (`refitrows.vt90L_vt90R.txt`) | MET |
| (F2) rows of the piece that move: 0 | **1,595** (`refitrows`, `refitmoves.vt90L_vt90R.txt`) | **NOT MET** |
| (F3) NORMAL differs on a row that neither moves nor shares a triangle with one that moves | 0; 6 differ, 4 move, 2 share (`normrows.vt90L_vt90R.txt`) | MET |
| (F4) rough file VT90L's byte for byte | ad91a0d7e99d… on both | MET |
| (F5) no field under roomMade worse | **2 worse**: face laugh farthestMm and gumFarthestMm 1.1 -> 1.35 (`roomworse.vt90L_vt90R.txt`); 6 differ and are not worse | **NOT MET** |
| (E1) lower row's top's greatest step no greater than the joint's (13.3 degrees) | 5 px, joint 5 px | MET |
| (E2) step 2 px or less and no greater than the joint's (26.3 degrees) | 2 px, joint 2 px | MET |
| (E3) lower row's paint past the joined row 0 / 0 px | 0 / 0 (`endpieces.vt90R.laugh.txt`: 1 joined piece; 2 pieces of 342 and 289 px at 26.3 as on VT90L) | MET |
| (E4) joined row 2,670 / 631 px or more | **2,667** / 631 | **NOT MET at 13.3 degrees, 3 px short** |
| (E5) gums' paint 71 / 14 px or fewer | 0 / 0 | MET |
| (N2) outside the boxes 0 px differ from VT90L's stills, lit and parts | lit **2,863** (13.3) / **602** (26.3); parts **29** / **3** (`outside.vt90L_vt90R.txt`) | **NOT MET** |
| triangles of the piece 4,112; no new draw | 4,234 with the band's 122, as VT90L; the head's one draw | MET |

How far, since the bars count "at all" (`refitmoves`, `diffby.vt90L_vt90R.txt`):

- Skin: 27 rows move, at rest by 0.0012 mm at most, each standing at a row his file moved (his 29 less the 2 the fit takes out).
- Piece: 1,595 rows move, at rest 36 of them (0.0012 mm at most). In jawOpen 1,161 rows differ by over 0.001 mm, 63 by over 0.01 mm, 2 by over 0.5 mm. In
  every viseme the greatest is 0.0082 mm (viseme_TH). FOUR rows differ by over 0.1 mm in a shape: gum rows 23025 (jawOpen 1.0 mm, mouthSmileLeft 0.87 mm),
  23026 (mouthSmileLeft 0.25 mm), 23997 (jawOpen 0.78 mm) and hollow row 24223 (mouthSmileLeft 1.0775 mm): the points the fit pushes to make room, which
  it now pushes otherwise (the roomMade and hollowKeptInTheHead fields that differ).
- Stills, the laugh, lit: 3,118 px differ at 13.3 degrees (3,065 by 1 level, 27 by 2, 19 by 3 to 5, 7 by 6 to 9; none over 9), 753 at 26.3 degrees (745 by 1
  level, 1 px by 12). By VT90L's parts' paint at 13.3: lower row 940, tongue 1,324, hollow 540, upper row 13, not the piece 14, other 287.
- CONTROL for the draws' tree (it was laid to 7a0b7d32 and back; see the slip below): VT90L's file drawn again on the tree as it stands: 0 px differ from
  its 9:3x AM stills on all four stills (`vt90Lcontrol.out.txt`). The px that differ are the file's, not the tree's.

The cause, MEASURED in the reports (`repfields.vt90L_vt90R.film.txt`): the fit's jaw is fitted to the head's skin's jawOpen step. Over pair n it was
fitted to pair n's own step and my closing's give-back was laid on after it; his file carries that give-back in its jawOpen on 29 rows, so the jaw is now
fitted to the changed step: jaw fitRmsMm 7.882 -> 7.888, turnDegreesAtJawOpen1 10.4 -> 10.41. Every row that follows the jaw moves by thousandths of a
millimetre, and the room-making that runs after it pushes one gum point fewer at jawOpen 1 (14 -> 13) and one fewer at the smile (5 -> 4). STATED: no
switch of the tool as it stands gives VT90L's piece rows back over his file; that would be a new knob (the jaw fitted to the step with the give-back
taken out again), which I have not written and do not propose without the lead's word.

B5222 (3): "If (c) is not met, name what is not and by how much, lay nothing". Nothing is laid.

## SLIP (told to the lead at 11:04 AM)

`/tmp/mi/laytree.sh`, laying the scratch test tree /tmp/wt231 back from 7a0b7d32 to db815417, wrote every file db815417 holds and 7a0b7d32 does not,
among them 1,181 pictures of pipeline/look (878 MB) the tree had never held; the disk reached 0 MB at about 10:50 AM for about a minute. Stopped; the
1,181 taken out by a list; the lay finished by `layback.py` (does not write new files under pipeline/look or audio/voice; stops over 250 MB); 2,067 sound
cuts (323 MB) taken out of the scratch tree. The tree reads db815417: 14,866 files, 0 differing by blob. B5222 (4): the 250 MB stop stays in every lay
tool and each lay's mail says the free MB before and after.

## Scripts

`vt90Rfit.sh`, `vt90Rcfit.sh` (the two fits), `vt90Rgate.sh`, `vt90Rgate2.sh` (line 1018), `refitrows.py`, `refitmoves.py`, `diffby.py` (reads),
`vt90Rdraw.sh`, `vt90Lcontrol.sh` (draws), `layback.py` (the lay tool).
