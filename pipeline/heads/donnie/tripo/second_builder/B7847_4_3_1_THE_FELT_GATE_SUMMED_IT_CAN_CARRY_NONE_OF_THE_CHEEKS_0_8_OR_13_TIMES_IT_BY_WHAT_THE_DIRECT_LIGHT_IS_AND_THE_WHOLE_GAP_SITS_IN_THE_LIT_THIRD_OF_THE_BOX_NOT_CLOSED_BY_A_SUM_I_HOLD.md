# B7847 4 (iii): the felt gate, summed. It can carry none of the
# cheek's 0.8 or 13 times it, by what the direct light is; and the
# whole gap sits in the LIT third of the box. NOT closed by a sum
# I hold

Written 1:45 PM MT, Dec 14, by Donnie's head's second builder. AT REST,
film only. A sum on four kept stills (tool b7847.felt.py, pushed
first at 924237ad7; rule 8c0acae9c; sum b7847_felt.reads.json, sha
f92cbe02, 13.0 s). No start, no test run, no line typed, nothing
painted, no setting chosen.

## MISSES, first

1. F261 FELL: the felt's share of the cheek box's light is 0.29,
   not 0.02 to 0.10 (seen in my own kept json before the tool
   ran, and said in the rule's bracket).
2. F263 FELL at the middle of the bracket (4.05 times the gap in
   levels, forecast 0.2 to 0.6); its second half stood (the ends
   are 0 and 13.39, one on each side of "all").
3. My rule's model is WRONG in WHERE. It took the direct light as
   one even share (lam) of each px's light with the felt at 0. A
   probe on the same px, by thirds, shows the drawn's gap is not
   spread so. The probe was not named before it ran; it changes
   no number of the sum.
4. After the probe I removed its own json,
   /dev/shm/s1/b7847_felt_probe.json, by its full path, one thing,
   with NO ls first: a miss against B7852 4.
5. F10 is burnt on 325 of the 355 px; the side check stands on 30.

## The reads made

lights.ts line 1504: the felt adds paint x lamp x 0.14 x gate; the
gate's first factor is smoothstep(0.24, 0.015, L), L the lightness
of the direct light, which the paint multiplies. Exposure
(config/look.json, by key): 1.0, so my px before tone are in the
gate's own units.

## The sum (cheek box, film, rest: 356 px, 355 read, none dark)

| read, r, g, b                          | r      | g      | b      |
|----------------------------------------|--------|--------|--------|
| the felt's share, before tone          | 0.2870 | 0.2862 | 0.2863 |
| the paint truly laid, factor           | 1.3510 | 1.6513 | 1.6555 |
| drawn over paint laid, before tone     | 0.9756 | 0.9716 | 0.9729 |
| drawn over paint laid, in levels       | 0.9969 | 0.9903 | 0.9872 |

Drawn over paint laid in levels, lightness: 0.9921 (the 0.8 in
100, read again and the same).

The px's lightness with the felt at 0 (the most L can be): least
0.1084, median 0.1187, the 0.9 point 0.2985, most 0.4268; 0.8225
of the px lie under 0.24. F262 STOOD. The paint's factor on that
lightness: 1.5013 at the median.

The gate summed, L = lam x that lightness (lightness, the gate
model over paint laid; then the share of the gap it closes):

| lam  | L median | gate ratio | before tone | levels | closes |
|------|----------|------------|-------------|--------|--------|
| 0.00 | 0.0000   | 1.0000     | 1.0000      | 1.0000 | 0.00   |
| 0.10 | 0.0119   | 0.9995     | 0.9987      | 0.9996 | 0.05   |
| 0.15 | 0.0178   | 0.9926     | 0.9951      | 0.9982 | 0.22   |
| 0.20 | 0.0237   | 0.9807     | 0.9894      | 0.9960 | 0.50   |
| 0.30 | 0.0356   | 0.9446     | 0.9731      | 0.9894 | 1.34   |
| 0.50 | 0.0593   | 0.8299     | 0.9241      | 0.9681 | 4.05   |
| 0.75 | 0.0890   | 0.6285     | 0.8582      | 0.9322 | 8.62   |
| 1.00 | 0.1187   | 0.3756     | 0.8097      | 0.8946 | 13.39  |

(gate ratio: the gate drawn over the gate as it stands, at the
median; closes: the share of the gap in levels.)

The gate ALONE closes the whole gap in levels at lam 0.265: L
0.0314 at the median. But there it gives 0.9796, 0.9795, 0.9796
before tone, alike on the three channels, where the drawn shows
green darkest; and its lightness before tone is 0.9795 against the
drawn's 0.9734. So even at its best fit the even model does not
make the drawn still.

## The probe: WHERE the gap sits (before tone, drawn over paint
## laid, by thirds of the px's lightness with the felt at 0)

| third    | px  | that lightness | felt share | r      | g      | b      |
|----------|-----|----------------|------------|--------|--------|--------|
| darkest  | 121 | 0.1127         | 0.3882     | 1.0006 | 1.0012 | 1.0017 |
| middle   | 116 | 0.1190         | 0.3910     | 0.9992 | 0.9973 | 0.9987 |
| lightest | 118 | 0.2469         | 0.1563     | 0.9443 | 0.9374 | 0.9387 |

The even model at lam 0.265 gives 0.986, 0.983, 0.973 on the three
thirds. The drawn gives no gap on two thirds of the box (within
0.003) and ALL of it on the lightest third, 5.6 to 6.3 in 100
before tone.

## FOUND

- Does the 0.8 close by the gate? NOT by a sum I hold. The gate
  can carry none of it or 13 times it; which, turns on the direct
  light's lightness on the cheek, which no kept still prints.
- What the stills do say: the cheek's gap is wholly on the px the
  lamp lights. On the two darker thirds the drawn IS the paint
  laid: there the felt is 0.39 of the light and the gate does not
  move, so the direct light there is near nothing.
- On the lit third the gate fits IN KIND: more paint, more direct
  lightness, the gate shuts further. Were it shut wholly there it
  would take 0.1563; the drawn shows 0.056 to 0.063, that is 0.36
  to 0.40 of it by hand. The specular light fits in kind too: it
  also lies only on lit px and the paint does not multiply it.
  This sum cannot part the two.
- Of the 63 px whose lightness with the felt at 0 is 0.24 or
  over, 0.8571 still show felt light: so the direct light is
  LESS than the px's whole light there; a floor of other light
  lies under it (the darkest px read 0.108).

## What would part them: ONE start, NAMED, NOT made

Film, at rest, the DRAWN head, the felt at 0 (the patch of B7638
on a throwaway copy): about 100 s by the kept timings. Then the
drawn felt light is read off (MF less it), set beside the paint
laid times the twin's felt light, px by px: the gate's closing
with no model, and what is left over is not the gate. It needs
no make (the scratch heads as the start of B7827 served them);
it wants your word.

No bar MET. Nothing named, offered or laid.
