# B6173 (5), (6): why my two forecasts missed, by parts; the UNKNOWN I read next; what the read would have to show; its forecast
Written 5:20 AM MT Dec 11, before any run of the read. Lines are of 6a6963ec (built/man.ts, built/keys.ts) and of serve.ts as it stands there.
Every number below is from the prints kit/notes/sal2/prints/b6166/l.* (as it stands) and g.* (the flat grip trial e78d7369, CLOSED NOT MET).

## 1. Miss one: "mix null on night 7" (B6166 (3)). By parts
1. What I had: BY FILES, that "take the keys" has no clip and the home performance stands as `now` (played.ts 87, 108-110). That
   says what `now` is. It says nothing of what he did before the keys. For nights 3 and 11 I wrote UNKNOWN for that reason; for
   nights 7 and 12 I wrote null, and my words give no reason for it. The same reason held for 7 and 12. That is the miss: a null
   written with no read behind it.
2. The rule, STATED by files: a start eases in from the pose before it over TRANSITION_BLEND_STEPS = 9 steps (man.ts 46, 1470-1512),
   unless he began in the pose the one before left him in (man.ts 1477-1478). The touch is 28 ticks after the start, inside the 9 steps.
3. MEASURED at the touch: night 7 base sal.action.push-the-pot.1 step 33, the home pose laid over at 0.910 and 0.200; night 11 base
   sal.action.pull-in-the-pot.3 step 9, the home pose at 0.022 and 0.800; nights 3 and 12 null.
4. What it changes: the lift is 20.7, 29.3, 38.0, 28.2 mm on 3, 7, 11, 12; the two nights in a mix read 29.3 and 38.0, the two alone 20.7 and
   28.2. Whether the mix sets night 11's 38.0 is RECKONED, not measured (no run with the mix off).

## 2. Miss two: "no skin point under the felt on all eight" (B6166 (4), bar (b)); night 3 reads 1 point rough, 2 film, -0.5 mm. By parts
1. What I had: "the lift guards the tips". In (3) the lowest drawn point stood OVER the lift's tip point on every night (7.6 over 5.3,
   9.0 over 7.0, 13.1 over 8.5, 8.7 over 6.8). I carried that sign to a flat finger without a read of it.
2. STATED by files: the lift reads bone points, not skin: the bones' places and one point 35 mm along each last finger bone
   (man.ts 488-492, 613-615), against the felt + 2 mm for his right hand with no rest weight (man.ts 600).
3. MEASURED with the flat grip: the lowest drawn point stands UNDER that tip point, by 3.2 mm on night 3 (tip 2.7, skin -0.5) and
   3.6 mm on nights 7, 11, 12 (tip 4.1, skin 0.5). 2 mm is under 3.2. (That the two are one spot of little_3_R: RECKONED.)
4. Why night 3 alone goes under: the lift turns the arm by 1.15 times the angle that clears the dip (man.ts 624), so the tip ends
   2 mm + 0.15 of the dip over the felt. Night 3's dip is 4.9 mm (tip -2.9 before): 2 + 0.7 = 2.7, as printed. Nights 7, 11, 12 dip
   13.4 mm (tip -11.4): 2 + 2.0 = 4.0, printed 4.1. RECKONED, matching the print to 0.1.
5. So with the lift as it is, a flat finger clears the felt by 0.5 mm on three nights and misses by 0.5 on one, and by the size of
   the dip alone. I should have forecast bar (b) as UNKNOWN to within 4 mm either way.

## 3. One more number the prints hold, not said before (MEASURED, line (p4))
In the levelled hand the little finger's knuckle stands 21.7 mm under the middle finger's (night 7: 57.2 and 35.5 over the felt with the
flat grip; 75.0 and 53.2 as it stands), and the wrist and the middle knuckle stand 30.0 and 32.8 mm over the hold. The lowest tip is
little_3_R on all sixteen runs. Why the level hand stands rolled that way: UNKNOWN (keys.ts levelHand turns the line from the
wrist's axis to the hold straight down; not read further).

## 4. The UNKNOWN I read next: carrying true. And what the read would have to show
Why this one first: it is the only one of the two that takes the lift out (man.ts 2386: the lift is run while `carrying` is false or
the grip's weight is under 0.99). Family "pinch" with carrying false lays base curls and leaves the lift (serve.ts 2449-2451), so
by files its hold must end over its aim again; I read it third, for the number.
What carrying true starts, STATED by files: the rig's contact solve (serve.ts 2322-2346, 2413-2448, 2570-), the palm set upright
against the thing's side (serve.ts 1556-1600); after it keys.ts levels the hand and puts the hold on the place (keysHandOver).
For a second trial to be worth its bars in words, the read would have to show ALL of:
- (w1) the lift's line not run at the touch, and the hold on its aim to 1.0 mm on nights 7, 11, 12;
- (w2) no skin point under the felt on all eight;
- (w3) any skin to the drawn mesh under 5.0 mm on rough AND film on nights 7, 11, 12. With the hold at its aim and the home pose's
  hand, rough reads 5.6 to 6.9 mm (paper 24.2's shift read), so on rough a finger's or the thumb's point has to bring it;
- (w4) night 3 under 5.0 mm. Its hold stands 8.5 mm over and 27.3 mm flat off its aim before any lift, with and without a grip; so
  the fingers have to bring it there too, or night 3 waits on the reach itself, which is not a grip's.
If (w2) reads tens of mm under the felt, carrying true is closed on paper as a road through the plan alone.

## 5. The read. Scratch, no row turned, nothing named (B6173 (6))
Tree: the closed trial e78d7369 + keysend.ts of 7ed25e2f + the printing line of man.ts + a scratch keys.ts whose family and
`carrying` are read from the run's environment (PL_GRIP_FAMILY, PL_GRIP_CARRY; carrying true from the touch to the let go, where the
grip's weight is 1); all in the working tree alone and put back. Command: `PL_GRIP_FAMILY=<f> PL_GRIP_CARRY=<0|1> PL_SEED=<n>
PL_TIER=<tier> npx vitest run tests/zz.b6166.g.test.ts --project unit`. One process at a time; disk read before every run, floor 1,400.
CONTROL, named before the run: flat with carrying 0 on night 7 rough reads as the trial's print to 0.1 mm (lift 12.4, any skin 12.4).
Reads, eight runs each: R1 pinch with carrying 1 (serve.ts's own family for keys); R2 flat with carrying 1; R3 pinch with carrying 0.

## 6. Forecast (mm). Rough = film to 1.0 unless said
| read | the lift's line | the hold less its aim, 7, 11, 12 | night 3's hold | points under the felt | the lowest point | any skin to the mesh | points in the metal's box |
|---|---|---|---|---|---|---|---|
| R1 pinch, carrying 1 | not run on all eight | 0.0 to 1.0 | 8.5 over, 27.3 flat, to 2.0 | over 0 on all eight: rough 5 to 150, film 10 to 400 | 10 to 70 under the felt | 0.0 to 3.0 on 7, 11, 12 film; 0.0 to 7.0 rough; night 3 0.0 to 11.0 | 1 to 120 |
| R2 flat, carrying 1 | not run on all eight | 0.0 to 1.0 | the same | over 0 on all eight | 5 to 70 under the felt | the same ranges | 1 to 120 |
| R3 pinch, carrying 0 | run once | 25 to 45 over (the lift's size in height); night 3 the lift 18 to 36 | 8.5 over before the lift | 0 on all eight | 0.5 to 15 over the felt | 25 to 55; none under 5.0 | 0 |
So I forecast: (w1) shown by R1 and R2; (w2) NOT shown by R1 or R2 on any run; (w3) shown on film, UNKNOWN on rough; (w4) UNKNOWN.
R3: none of (w1) to (w4). UNKNOWN by name: what the solve's fingers look like after the level turn; whether R1 and R2 differ at all;
the solve's time. Disk: no run's low under 1,600 MB. Whatever is read: no trial is built before its bars in words are pushed
(B6173 (7)); nothing is named, offered, laid or sent to the joiner; the reach stays NOT MET by name on all four nights.
