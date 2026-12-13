# B7753 2 (iii): WHAT RAISES THE CHEEK'S RED FROM REST TO THE LAUGH

Reads, named first: my kept stills of twelve cells (the page, the reach,
X2; film and rough; rest and laugh), my kept masks, the copy's kept
numbers (b7673_measure.reads.json), my kept tone lines (b7610.driver.py);
by file src/scenes/men/laughbeats.json l.68 to 74,
src/scenes/donnie/built/head.json l.1764, src/world/lights.ts l.1216,
1260, 1388 to 1400, src/capture/api.ts l.882 to 891. Nothing started, no
test run, no line typed, no copy opened. Tool b7753.sum.py (12fb3b155,
before it ran); output b7753_sum.reads.json.

Guard, first: the ruling's "film 1.142 to 1.324 on the page" sets a rest
red with the clipped px LEFT OUT beside a laugh red of ALL px. Like with
like, my numbers are 1.066 to 1.324 (all px) or 1.142 to 1.461 (clipped
left out). This paper reads all px.

## By sum: most of it is the tone, working on a darker cheek

For each state I took the REST cheek px back before tone, scaled them to
the level the LAUGH's cheek measures, and toned them again. Nothing else
is changed: no shape, no light, no place. The red that alone gives:

  state      tier    rest           laugh          rest px at the
                     level  red     level  red     laugh's level: red
  the page   film    1.412  1.066   0.937  1.324   1.268
  the page   rough   1.418  1.064   0.891  1.358   1.296
  the reach  film    0.998  1.247   0.808  1.437   1.386
  the reach  rough   1.001  1.246   0.788  1.464   1.404
  X2         film    0.972  1.172   0.785  1.348   1.288
  X2         rough   0.975  1.170   0.772  1.389   1.298

By hand from that table, the share of the rise that the fall of level
alone gives: the page 0.202 of 0.258 (film), 0.232 of 0.294 (rough); the
reach 0.139 of 0.190, 0.158 of 0.218; X2 0.116 of 0.176, 0.128 of 0.219.
That is six to eight tenths. The picture's tone presses red toward green
where the px are bright; where the cheek falls darker, it lets the
skin's own red through. (On the page at rest 466 and 485 px clip in red:
its rest row is the less sure.)

The rest is in the light BEFORE tone: the cheek's red over green before
tone, rest then laugh:

  the page   film 2.562, 2.836   rough 2.560, 2.850
  the reach  film 2.608, 2.896   rough 2.611, 2.975
  X2         film 2.315, 2.597   rough 2.317, 2.649

Each channel before tone, laugh over rest (red, green, blue): the page
film 0.702, 0.634, 0.658; the reach film 0.858, 0.772, 0.804; X2 film
0.863, 0.770, 0.801. Green falls most, red least, in every state: the
light the cheek loses at the laugh is the whiter part.

## By file: what I can and cannot name

- THE TONE: the page draws through the renderer's tone mapping
  (src/capture/api.ts l.882 to 891 keep and put back
  renderer.toneMapping and its exposure). No line of the head's shader
  makes this share; it is the picture's curve on a darker cheek.
- THE GRADE: MEN_SKIN_GRADE.donnie's 1.92, 2.48, 2.28 (lights.ts l.158)
  multiplies the paint on rest positions (l.1388): it is the SAME at rest
  and at the laugh. It sets how red the skin is under the tone; it does
  not make the rise.
- WHAT DARKENS THE CHEEK at the laugh, and takes its whiter light: NOT
  READ to the line. The laugh is the face line F1.34
  (laughbeats.json l.68 to 74: ten beats, end 131;
  src/scenes/donnie/built/head.json l.1764 holds its table), and I did
  not decode which shapes it drives or by how much. lights.ts l.1216 and
  l.1260 hold a shadow term (hfShadow) that the head's added lamp is
  multiplied by; I did not read what it is taken from. And my boxes are
  ridden anew to each laugh still: part of the fall is the PLACE read
  (B7718 1), not the skin.

## What follows, and does not

A grade cannot close the gap between rest and laugh: it moves both. By
sum the gap closes only if the cheek at the laugh is lit as at rest, or
the whiter light it loses is put back. Which line would do that I cannot
say until the shapes of F1.34 and the shadow term are read.

Nothing is chosen, named, offered or laid by this paper. No bar MET.
