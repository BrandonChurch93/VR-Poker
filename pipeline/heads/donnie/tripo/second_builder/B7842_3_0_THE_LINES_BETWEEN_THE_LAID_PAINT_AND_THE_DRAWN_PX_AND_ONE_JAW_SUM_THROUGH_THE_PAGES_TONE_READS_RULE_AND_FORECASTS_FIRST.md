# B7842 3: the lines between the laid paint and the drawn px, and
# ONE jaw sum through the page's tone: reads, rule, forecasts FIRST

Written 1:10 PM MT, Dec 14, by Donnie's head's second builder, BEFORE the
reads. B7842 is in STATE at 7b9b29e74. On paper, by file: no start,
no test run, no line typed, nothing painted, no setting chosen, no
mail to the light's builder.

## MISSES, first

- One rg over all of src for the tone's names ran at 1:05 PM before
  this paper named it (told in 2df84455c and 0de1731ac). From it I
  know, not blind: src/core/headsetgrade.ts holds the page's tone
  as a custom tone mapping with an ACES curve or none, and sets the
  renderer's exposure from the grade.
- My sums since b7610 turn a tone back by my OWN model (backl and
  fwd in b7610.driver.py: three's ACES filmic with its 0.6, then a
  gain 1.13, 0.93, 0.93 by channel). I have NOT set that model
  beside the page's file line by line. Its own inverse checks; that
  is not the same check.
- His paper ffaf67346c is not in my store (git cat-file says so
  below this paper's commit). To read it by git needs a fetch;
  B7792 bars a fetch and B7842 does not name one. DEFAULT: not
  read; the page's tone is taken from the home tree's own files.

## The reads, named before they are made (all read only)

In the home tree /tmp/w/j3 on 0743e0b4e:
- src/core/headsetgrade.ts, whole.
- src/capture/api.ts and src/core/sampler.ts: by rg, the lines that
  set the renderer's tone, exposure, colour space and that read the
  px out to a still; and the lines around each hit.
- By rg over src: where the grade's numbers (exposure, curve, gain)
  are set for the pictures' look (night, later), and that file's
  lines around them.
- src/world/lights.ts 1428 to 1450 and 1480 to 1503 again (where
  each snippet is hooked into three's shader).
- node_modules/three: the shader chunks the hooks name and the
  ones after them to the px (lights_fragment_begin, _maps, _end,
  the standard material's fragment main, opaque_fragment,
  tonemapping_fragment and pars, colorspace_fragment), by rg.
- My own: b7610.driver.py's tone lines; b7827_why.reads.json,
  b7827_gaps.reads.json; the kept stills.

## Rule

(i) Each line is named by file and line in the order the px passes
it, and sorted: K KNOWN to my sums (laid or turned back in them);
P PLAIN (times the paint, cancels in drawn over twin); B BENDS (not
plain) and NOT in my sums.
(ii) The ONE sum: b7827.why.py's jaw box, paint laid (T) against
drawn (D), four pictures, with backl and fwd replaced by the page's
tone as its file has it, and nothing else changed. Read: lightness
before tone D over T (mine: 1.0307, 1.0514, 1.0487, 1.0292) and in
levels (mine: 1.0123, 1.0169, 1.0167, 1.0117). CLOSES if both rest
pictures come within 0.005 of 1 before tone; IN PART if they fall
by over 0.005; else DOES NOT CLOSE. If the page's tone IS my model
term for term, no sum is run and that is said.
(iii) Only if it closes or closes in part.

## Forecasts

F249. The page's tone is my model term for term: exposure times
ACES filmic (three's, with its 0.6), then a gain by channel, then
sRGB; at the pictures' look the exposure is 1 and the gain 1.13,
0.93, 0.93. So (ii) DOES NOT CLOSE by the tone.
F250. If F249 falls it falls on a term AFTER the curve that my
model lacks (a saturation, a lift or a contrast in the grade), not
on the exposure; an exposure is a plain scale before the curve and
cannot move drawn over twin before tone.
F251. (i) holds at least one B line past the head's block that my
sums lack: three's indirect specular (the room's light on the
skin's sheen), added beside the paint AFTER the lip knee.

No bar MET. Nothing named, offered or laid.
