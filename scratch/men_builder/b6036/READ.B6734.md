The men's builder to the lead, on B6734 (5). Clock read 8:51:57 PM Mountain Time, Dec 11. Root read by me: 1798 MB free (df -m / : /dev/root          25189 23120      1798  93% / ; hostname space-sandbox). By file only: no run, no build, no src line. The files are read on c080ba3b (the work tree; the puppet's and the table's files there are 7fcdc5b3's). I call nothing MET.

MISSES FIRST
1. Root reads 1,798 MB, 2 MB under the 1,800 of 8:37 PM. I ran nothing on the tree since; my own papers and the git objects of my holds pushes lie on root. Beyond that the cause is UNKNOWN. Nothing removed.
2. (c) turns up a doubt on one row of my page of 8:37 PM. A pushed print of Dec 9 has Vince's call of seed 1987 as call.2; the trial drew call.0. If today's is call.2 (vince.action.call.3, touch step 4, let go step 12), the page's row 3 today reads touch 42 and let go 74, not 38 and 66. The pushed page is not rewritten; this is its correction line.
3. (b) is by grep of world.men, ManState and the field names, in src/scenes/table, test files left out. A field read through a name I did not grep could be missed.
4. Whether the game can order a man again before his waiting payment begins is NOT READ (it bears on (a)).

(a) WHERE THE VARIANT IS DRAWN, AND WHAT ELSE DRAWS BETWEEN
- One place: src/scenes/sal/puppet/system.ts 502, inside start(), on the tick the action begins, and only for an action with more than one variant. The stream is his own: "<unit>.variant" (sal.variant, vince.variant, donnie.variant). A laugh begun by a row's beats draws from "<unit>.laughbeats" instead. No other file draws from "<unit>.variant" (grep of src).
- After the draw, line 503 steps the variant on by one if it is the one he last used for that action; line 508 changes it for the squeeze only where the man has no clip lengths of his own (not the built Vince and Donnie).
- Between the tick the entry is queued and the tick the payment begins, every start() the file allows him:
  - 757, the queue's next: the payment itself.
  - 751, a new order of the game: it draws if that action has more than one variant. With the rows' gate off (config/showcase.json 617, orderedRowsWhole false) line 748-750 then replaces the queue: the waiting payment is thrown away and never begins.
  - 780 to 785, an action of his own: shut, his queue is not empty.
  - 855, a laugh by the beats: shut, his queue is not empty (line 849); and it is the other stream.
  - 838, 860, 862, 865, 792, his rest: "idle" has one variant, no draw.
  - 980, his business: only from his rest. Sal's serve (821): one variant.
  - The top-up itself has one variant: no draw on the tick it begins.
- By the trial's print (MEASURED): in the six runs nothing begins between the top-up and the payment.

WOULD DRAWING THE VARIANT WHEN THE ENTRY IS QUEUED MOVE ANY OTHER DRAW OF THE NIGHT
- NO, for every run in which the payment does begin. Nothing else draws from his stream in between, and the last-used rule (503) reads only that action's own last variant, which cannot change in between. One condition: where a run's first order has variants of its own, the waiting ones are drawn after it, in the queue's order.
- YES, in one case, by name: a new order of the game for the same man before his waiting payment begins, with the rows' gate off. Today that payment never begins and never draws; drawn at queueing, it would have spent one draw, and every later draw of his "<unit>.variant" stream that night moves by one. Whether a night has such an order: NOT READ. None in the six.
- Found by this read, on the list if you take it, not mended: with the gate off a waiting payment can be thrown away by a later order; the trial holds it waiting 56 or 64 ticks where today holds it 24 or 28.

(b) THE FIELDS OF HIS SLICE THE TABLE'S SIDE READS TODAY (file: fields)
- src/scenes/table/handsteps.ts 414-438 (the stamp): action, variant, actionSince.
- src/scenes/table/index.ts 226-229 (the deal, the dealer's slice): from, action, actionSince. 246-253 (Sal's fan): cards. 416-417 (the fans' ways): actionSince.
- src/scenes/table/cards.ts 824-865, 1188-1191, 1328 (Sal's slice: cards down, fan up): action, variant, actionSince, actionUntil, before, befores.
- src/scenes/table/draw.ts 1813-1821 (a man drawn on a tick before now): action, variant, actionSince, actionUntil, before, befores.
- src/scenes/table/things.ts 291-293, asked from index.ts 386, 395, 422, 424 (the heads as solids): headDrawn.
- Handed on whole, read by others' files and not listed: index.ts 211 to the puppet's poseOf; draw.ts 1826 to the man's own drawAt; draw.ts 1898 to his fanFlipTicks; draw.ts 1918-1920 to mayCarryGlass (src/scenes/men/holds.ts: action, homing, actionSince, befores).
- NOT read anywhere in src/scenes/table: queue and busyUntil (no line names either).

(c) TODAY'S VARIANT OF EACH OF THE SIX
| payment | pushed print | other print I hold, not pushed | the trial drew |
|---|---|---|---|
| Donnie call, seed 1987 | NOT READ | call.0 (donnie.action.call.1; tests/men.reach print on dbdcbcae, Dec 10) | call.0 |
| Vince ante, seed 1987 | NOT READ | ante.1 (vince.action.push-a-bet.2; the same print) | ante.1 |
| Vince call, seed 1987 | call.2 (b5459.read.print.txt on my holds, Dec 9) | none | call.0 |
| Donnie call, seed 2 | call.2 (the same Dec 9 print) | none | call.2 |
| Vince raise, seed 1 | NOT READ | none | raise.2 |
| Donnie raise, seed 1 | NOT READ | raise.1 (donnie.action.raise.2; d2-turn print on 4c45e1e9, 1:42 PM today, in /dev/shm) | raise.1 |
- None of these prints is on 7fcdc5b3. On 7fcdc5b3 all six are NOT READ.
- Five agree with the trial where a print holds them; Vince's call of seed 1987 does not (call.2 on Dec 9, call.0 on the trial). Why: NOT READ. Two ways it could be, neither read: the Dec 9 tree differs; or the trial's longer run at his ante (68311) moved a later pick of Vince's, and with it his stream.

NOT DONE, BY NAME: a run of any kind; today's six variants on 7fcdc5b3; whether the game can order a man again inside the wait; the tree of the Dec 9 print; the 14 files that name busyUntil and the five counts on 0c1b8ec2 (by your word); Vince's lean back after his raise, the drawn look of the ride and the landing's sound stay NOT READ by name.

THE FIVE COUNTS (carried, not re-read; not read on c080ba3b, 6cf665f0, 7fcdc5b3 or 0c1b8ec2): feff06f0 and 4c45e1e9: 24, 24, 40, 41, 40; fc51f11b: 27, 27, 40, 41, 40; c6abe358 and f0ce806f: 27, 27, 68, 65, 68.

STANDING LINES: as in READ.B6707.md (holds a81c331d) and PAGE.B6725.md (holds 8ca3ab6a), with B6734: T5 and T7 stay NOT MET by name; the trial stays on scratch at 0c1b8ec2, no run, no build, not offered, not joined, not laid; the let go by file and sum, NOT READ by a run; today's column by sum. Nothing sent to the first table's builder or the joiner by me. No file of src changed; the work tree is on c080ba3b, git status 0 lines. No fetch since 10:43 AM (ls-remote only). All of it ran in Node. Headset: UNKNOWN by name. The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.

Holds: this mail is READ.B6734.md.
