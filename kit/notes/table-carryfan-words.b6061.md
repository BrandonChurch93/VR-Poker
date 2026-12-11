# The fan's way down: the row's words, every place that reckons the share, and the sums (B6061 (5), B6080 (2))

Dec 11, 2026, table_builder_twenty. By files and by sums. No build, no draw, no run for this paper.
Read on the scratch tip a159ce212340e6561fc65a566093e1d84ee0c63c and on the tree it lies over,
94f5589136f458af1160a9560f833efccb30f82c. The two test files quoted are the same on both (MEASURED by
diff). Headset: UNKNOWN. tests/table.carryfan stays NOT MET by name on a159ce21, 2 of 2 red by the build.

## 1. The row's words on the share, word for word (tests/table.carryfan.test.ts)

Lines 8 to 10 (the file's head):

```
 8  // scene. Within FAN_WAY_TICKS ticks of the tick he lays the fan down or takes it up (`fanFlipTicks`) a card is
 9  // on its way between the two places (B785, 4): on the straight line between them, at the share of the way
10  // that is gone. Both tiers. No browser: the body files are joined from this machine's disk.
```

Lines 103 to 105 (the share, one sum for the way up and the way down):

```
103             // How much of the way between row and hand is gone at this tick (B785, 4): FAN_WAY_TICKS ticks from
104             // the tick he lays his fan down or takes it up in what he plays, that tick the first.
105             const gone = Math.min(1, (held.fanFlipTicks(world.men[who], tick) + 1) / FAN_WAY_TICKS);
```

Lines 108 to 117 (what is asked of a card on its way):

```
108             if (gone < 1) {
109               // On its way: on the straight line between its place in the row and its place in the hand, at
110               // the share of the way that is gone.
111               way += 1;
112               const share = isDown ? 1 - gone : gone;
113               cards.forEach((t, i) => {
114                 const row = rowCardPose(who, Number(t.data.slot), false);
115                 const inHand = fanCardPose(hold, i, cards.length);
116                 const want = [0, 1, 2].map((a) => row.p[a]! + (inHand.p[a]! - row.p[a]!) * share);
117                 expect(dist3(drawn(t.id).p, want) * 1000, `${label}: ${t.id} is ${share.toFixed(3)} of its way from row to hand, mm`).toBeLessThan(0.01);
```

`hold` (line 107) is his left hold at the tick read, so the line is to his hand of this tick. The bar is
0.01 mm. On a159ce21 the row reads "Vince fold.1@16: card.0 is 0.583 of its way" and the card 20.3 mm
from the place wanted (MEASURED): the trial has it at 0.667 of its way from row to hand, one twelfth
behind on the way down.

## 2. Every other place that reckons the share on the way down, by file and line

In the table's own files (src/scenes/table):

- cards.ts line 924, `FAN_WAY_TICKS = 12`; line 926, `fanWayShare(ticks) = min(1, (max(0, ticks) + 1) / 12)`:
  that tick the first. On 94f55891 this one sum serves both ways.
- cards.ts line 934, on a159ce21 only: `fanWayShareDown(ticks) = min(1, max(0, ticks) / 12)`: 0 on the laying
  tick.
- draw.ts lines 1915 to 1918, Vince's and Donnie's fan as drawn. On 94f55891:
  `const gone = fanWayShare(held.fanFlipTicks(world.men[name], frame.tick)); return held.fanDown(now()) ? 1 - gone : gone;`
  On a159ce21: `return held.fanDown(now()) ? 1 - fanWayShareDown(ticks) : fanWayShare(ticks);`
  This is the one place the trial changes, and the one place the row reads.
- draw.ts lines 1801 to 1804: what is drawn is the lesser of two shares, the card's own in the world
  (`fanUpOf`) and what the man plays (the line above).
- cards.ts lines 1214 to 1300, `stepFanWays`, the world's own way (`data.fanUp`, the card's `t.p`). Lines
  1258 to 1269: on a tick the man's body steps the share is 0 and the card "goes with the hand alone"; on
  the three ticks between it goes four ticks' worth of the way. Line 1389: a fan laid down starts at
  `FAN_WAY_TICKS`. Line 1298: `s = t.data.fanUp / FAN_WAY_TICKS`. Lines 1320 to 1324, `fanUpOf`.
- cards.ts lines 1329 to 1364, `salFanUp`, Sal's fan as drawn. Its words, lines 1331 to 1334: "the tick he
  starts to lay it down it stands, since his body steps into the new action on that tick and the world's
  own way takes no step of its own on such a tick either (`stepFanWays`): the card goes with his hand alone
  there (the lead's B5897, Dec 10, 2026 ...)". The line that does it, 1361:
  `if (downs[ago] && !downs[ago + 1]) continue;`. Line 1362 goes 1 / FAN_WAY_TICKS a tick.

So, by files: of the three reckonings of a way down, two already take no share on the tick his body steps
into the laying (the world's own, and Sal's as drawn, the second by B5897). The third, Vince's and
Donnie's as drawn, takes a twelfth on that tick on 94f55891 and none on a159ce21.

In the tests:

- tests/table.carryfan.test.ts lines 105 and 112: above. The only row that holds a card on its way down to
  a place by the share.
- tests/table.heldcards.test.ts line 184: the same sum, `(fanFlipTicks + 1) / FAN_WAY_TICKS`. It is used at
  lines 185, 186, 190 and 195 to say whether a card is in his hand, on its way or in his row, and asks a
  place (0.01 mm) only of a card in his hand. It passes on a159ce21 (MEASURED in the group).
- tests/table.fandown.test.ts (mine, the trial's red row): no share; 0 steps over 60 mm to tick 14,800 of
  seed 16.
- tests/table.fansteps.test.ts line 186: `FAN_WAY_TICKS` 6 or more; its rows read steps as drawn. 6 of 6
  pass on a159ce21 (MEASURED).
- tests/scene.men.holds.test.ts lines 254 to 272: the count `fanFlipTicksAt` itself, not a share. Not the
  table's. NOT RUN on a159ce21.
- tests/scene.sal.actions-props.test.ts lines 574 to 589, tests/scene.sal.smoke-track.test.ts lines 368 to
  386, tests/scene.sal.transitions.test.ts lines 1016 to 1018: Sal's ways by `FAN_WAY_TICKS`. Read at those
  lines only; NOT READ whole and NOT RUN on a159ce21. The trial changes no line Sal's fan goes through.

Found by one search of src and tests for FAN_WAY_TICKS, fanWayShare, fanFlipTicks and fanDown(. NOT READ:
a place that reckons the share without any of those names.

## 3. Can a way down that keeps that tick the first hold 60 mm? By sums: no

The rule as the row words it: on the laying tick T one twelfth of the way is gone, and the card stands on
the line from its row to his hand of this tick. Write h for the step his hand's place for the card takes
on T and w for one twelfth of the way from his hand of T to the row. The tick before the card was in his
hand, so its step on T is h and w laid end to end as arrows: no other term, and nothing in the rule is
free.

The numbers I have (MEASURED, seed 10, card.22, the print of Dec 10 in
kit/notes/table-fandown-handstep.b5949.md): his hold's step on T 46.0 mm; the card's step on each of the
next three ticks, where the hand stands, 24.3 mm; the card's step on T 61.1 mm.

- Two arrows of 46.0 and 24.3 mm make between 21.7 and 70.3 mm. 61.1 mm puts them 62.7 degrees apart.
- For 60.0 mm or less they would have to stand 66.4 degrees apart or more. They do not on any of the 35
  steps of the 24 nights (60.0 to 61.2 mm, all on a tick Donnie lays his fan down in "pull in the pot"),
  nor on the five where tests/table.fandown was red on 181fea47 (seed 16, tick 14,772: 61.0, 60.6, 60.4,
  60.2 and 60.0 mm as printed).
- The card's own step in his hand is within about 1 mm of the hold's (45.3 against 46.2 mm on tick 99,356),
  so the angle is good to a few degrees and no more. Seed 16's five steps are taken by the same action and
  the same size; their own h and w were not printed.
- My 11:22 PM mail gave the split as 42.2 with 24.3 mm (48.7 to 66.5). That split mixed two ways of
  cutting the same step; the one here is exact for the numbers measured. 61.1 mm lies inside both.

So with that tick the first, the line to this tick's hand, twelve ticks and the hand's step as it is, the
step is what it is: over 60 mm. One of four things has to give. Sums only; none is built but (a).

| what gives | the step on T, by sum | what it moves |
| --- | --- | --- |
| (a) the tick: the way down begins on the tick after (the trial a159ce21) | 46.0 mm, with the hand | the row's words "that tick the first" on the way down; carryfan red, 2 of 2 |
| (b) the count: 16 ticks for 12 | 56.7 mm (46.0 and 18.2 mm at 62.7 degrees) | FAN_WAY_TICKS for every fan, up and down, the world's and Sal's; the row's words stand |
| (c) the line: to his hand as it stood the tick before the laying | 26.3 mm on each of the 12 ticks | the row's words "on the straight line between them" as line 107 reads the hold; carryfan red by up to the hand's later steps |
| (d) the hand: its 46 mm over four ticks, or the laying on a tick the body does not step | not reckoned | the men's files, not the table's; not opened |

The forecast for (a), written before the trial's nights were read (the note above, "By sums for the first
way"): 46.0 mm on T, then 24.3 mm, 54.8 mm at the most on the hand's next step. Reckoned again here with
the angle of the print: 8/12 of 45.8 mm (30.5 mm) and 24.3 mm at 60.9 degrees, 47.4 mm. MEASURED after, on
a159ce21: seed 22, card.28, 45.3 mm on the laying tick and 47.0 mm the largest on that way down; all nine
nights that had steps over 60 mm read 0.

The forecast for (b), not built and not to be taken as read: 56.7 mm on T and 43.4 mm on the hand's next
step, on seed 10's print. The largest of the 35 is 0.1 mm over seed 10's, so about 3 mm of room by sum.

The forecast for (c), not built: 26.3 mm a tick (the way from his hand of the tick before is 315.4 mm).

## NOT READ

- The four files outside the table's group that name the fan's way (scene.men.holds, scene.sal.actions-props,
  scene.sal.smoke-track, scene.sal.transitions) on a159ce21.
- The nine nights on the joiner's tip (B6057 (5)); browser files; the headset.
- The h and w of any step but seed 10's card.22.
