# WORDS_a.md: the lead's B5711 (3)(a): which term makes the black px, read by files. Written 12:32 AM MT, Dec 10 (the clock's print), BEFORE the tool

No draw, no build, no bar, no file changed. The px: the 11 px of [0, 0, 0] on the four rough stills of VT95r at the laugh's peak (lmB_r70 at 70 degrees,
lmB_r35 at 35, k1_r30 at 30, k1_r40 at 40; b5700/RESULT_1.md, RESULT_2.md), whose term I listed as UNKNOWN by my own rule.

## What the page's files say (the base tree b581e6db; read, not run)
1. The head's material is three's standard one; the stored colour (COLOR_0) reaches the picture in ONE line: `diffuseColor *= vColor`
   (node_modules/three, super-three 0.185.0, ShaderChunk/color_fragment.glsl.js). vColor is a plain varying (color_pars_fragment.glsl.js): not "centroid".
2. The rough tier draws once with 4-sample hardware MSAA (config/showcase.json tiers.rough.samples 4) into a half-float target
   (src/core/sampler.ts, sampleTarget: type HalfFloatType, samples). Half-float keeps numbers under 0.
3. With MSAA a triangle's colour is worked ONCE a px, with its varyings taken at the px's MIDDLE, and written to those of the 4 points the triangle
   covers. Where the middle lies off the triangle the varyings are carried past its edge; a stored colour can then fall under 0 (STATED: this is the
   card's rule for a plain varying; it is not in the repo's files).
4. A colour under 0 makes the two DIFFUSE lights (the lamps' straight light and the ambient light, both times the base colour) under 0; the shine is
   worked from 0.04, not from the base colour (metal 0), and stays 0 or over.
5. The 4 points are averaged; the grade then takes max(sum, 0) (sampler.ts, gradeFragment) and the tone curve; a sum of 0 or under in all three
   channels gives [0, 0, 0].
So by the text the only term that can go under 0 is the base colour (stored colour carried past an edge) through the diffuse light.

## The forecast (tool black3.py), by the head's file and the stills in hand
For every px of the mouth's field on the four stills: the lay at the px's 4 points (the usual pattern A, and B, the same up-down turned), each point's
triangle and part, and that triangle's stored colour (i) carried to the px's MIDDLE and (ii) at the point itself. The light on a part near the px is
read from the still: the grade is undone (sampler.ts's own numbers; config/look.json: exposure 1, the ACES curve, gain 1.13, 0.93, 0.93, lift 0,
saturation 1) on px that are whole of one part (64 of 64 cells), and divided by their stored colour; the middle value of such px of the same part within
4 px (8 px if fewer than 3) is the part's light there. Forecast of a px = the mean over its 4 points of (stored colour as carried) x (its part's light).
Printed: the grade's round trip on the field (it should give the still's bytes back to 1 of 255); each black px with its forecasts; counts.

## The rule for MEASURED or STATED, set down now
MEASURED ("the stored colour carried under 0 past its triangle's edge, through the diffuse light") if, by ONE of the two patterns:
 (a) the forecast with colours carried to the middle is 0 or under in all three channels at 9 or more of the 11 black px, and
 (b) it is so at 3 or fewer px of the fields that are not black, and
 (c) the forecast with colours at the points themselves is so at 0 of the 11 black px.
Else STATED: the text's chain above stands as STATED, with the counts. Which diffuse light (lamps or ambient) is not split by this read either way: both
are times the same base colour; that stays UNKNOWN without a draw.
STATED in any case: that the preset hand.before-draw leaves the grade's numbers as config/look.json has them (not read).
