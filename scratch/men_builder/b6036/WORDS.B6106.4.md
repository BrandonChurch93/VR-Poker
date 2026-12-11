# B6106 (4), (5), (6): the P1 trial. Bars, forecast and what is printed, before the first line of code.

Written 2:04 AM MT, Dec 11, 2026, by the men's builder. A TRIAL on a scratch branch of its own,
scratch/men_builder-b6106-p1, cut from my scratch tip f0ce806f, not on 1c770e9f. Nothing is named, offered or
laid; 47016648 stays the named hash. No pin, mark, tick or seed is changed and no row is skipped; no made file is
made again; the rows that read red stay red by name on scratch and are listed.

P1, THE RULE: on a drawn step the paced turn of his shoulders moves from the paced turn of the step before toward
the look's own turn by no more than the band widens on that step (shouldersBandAt(n) - shouldersBandAt(n-1)); on
the first step of a pace it moves from the turn before, as today. The band is the sum of those, so the band as it
stands holds. The head takes what the shoulders leave, as now. OVER_MOST_STEPS stays 8; no bar's measure moves.

WHERE (four files, mine): `lookPaced` in src/scenes/men/sip.ts takes the paced turn of the step before and the
step's width; src/scenes/men/headsum.ts, src/scenes/vince/built/man.ts, src/scenes/donnie/built/man.ts hand it in.
No line of src/faces/live.ts, no number of config/showcase.json, nothing of Sal's drawer.

HOW THE TURN OF THE STEP BEFORE IS HAD: no table, no memo between drawings. A drawing walks from the first step of
the pace (the action's first step; the join's first step for a clip joined after a walk) to the step before its
own, each step read on its own pose, tick, bound and taking-off, and keeps nothing when it returns. The same walk is
made wherever a turn is read "as it was drawn" under a pace: the action before on its last step (`paceBeforeOf`)
and the walk's last step (`joinedPaceOf`, and the way's start in the two man.ts).
DECIDED WITHOUT YOU, three things, say if wrong:
 1. A sip's steps home below the grab (`walkOutPaceOf`) are left as they are: there the band narrows step by
    step, and P1's rule says nothing of a band that narrows. They are not in men.pacestep's counts (the count
    begins at the clip's first drawn step).
 2. Inside ONE drawing's walk the turn before of the pace is read once for each kind of step (in a sip or not, with
    the sip's bound or not), not once a step. It lives in a local of that walk and is gone when the walk returns. If
    that is a table in your sense I take it out and the cost rises.
 3. The walk reads earlier steps on the world as it is given to this drawing, at the earlier step's tick. If a look
    changes inside the pace, whether the walk reads the earlier steps as they were drawn then: UNKNOWN, not read.

THE BARS, yours, as written:
 (a) Vince's two cut rows of men.pacestep read 0 steps over the pace in both sips, where they read 27 of 551 today.
 (b) No row reads red in a file that this forecast does not name; each red row is listed by name with its old pin
     and its new reading.
 (c) On the window of the trace a drawing made alone gives the same drawn turn, to the last digit printed, as the
     same step drawn in a run in order.
 (d) No step of a wrist passes 60 mm in men.wrists60, men.sipcuthome, men.sipcuts, men.cuts, men.reach,
     men.reachlook.
 If (a), (c) or (d) is not met the trial is closed NOT MET by name and I mail at once.
 How (c) is read: a scratch print on the four clips of the B6102 trace (call.1, push-a-bet.1, raise.1,
 push-a-bet.3 cutting sip.1 and sip.2): every drawn step of the read drawn twice, once by a man built new for that
 one drawing, once by one man drawing the steps in order; the two turns printed to 6 places of a degree and compared
 as printed.

THE FORECAST (a forecast, nothing read). FILES NAMED AS FORECAST RED OR MAYBE RED:
 1. men.pacestep (21 rows; today 2 failed, 12 passed, 7 expected fail):
    - Vince's two cut rows: 0 of N (bar (a)); red against pins 64 of 549 and 63 of 550, as they are RED BY NAME now.
    - Vince from his rest: 0 of N; red against 9 of 122.
    - Donnie's four counts: red against 17 of 151, 68 of 606, 65 of 609, 68 of 606. The 114 of the same two lines
      I forecast gone. The 104 at the band's edge are LEFT OUT of the forecast as told: I forecast nothing of them,
      so his counts are forecast "8, 32, 32, 32 or fewer". (STATED, not a forecast: P1's rule as written bounds a
      step whichever line moved it.)
    - The 7 rows written to fail (NOT MET, B3287 (3)): Vince's 3 turn red (a row written to fail that passes);
      Donnie's 4: left out.
    - The 7 rows of the drawn step by which the pace reaches the look's own turn: under P1 the drawn turn follows
      the own turn later: some red, how many UNKNOWN.
 2. Cost: men.facereads (5 count rows red on pins 7.80, 7.80, 16.24, 16.54, 16.14; its 5 NOT MET rows further off),
    men.startcost (5 rows; "over 1 more whole write in 0 of 5,736" red), men.headcost (its 4 passing rows red).
 3. The pace's own files: men.pacebefore, men.pacejoin, men.pacedmix, men.secondturn, men.joinread: some red,
    how many UNKNOWN.
 4. The wrists (6.6 mm a degree of his shoulders, STATED in drawn.ts): men.wrists60, men.sipcuthome, men.sipcuts,
    men.cuts, men.reach, men.reachlook, men.wriststeps, men.farwrists, men.reachjoins, men.wayin, men.walk: pins of
    the longest step may move. Bar (d): I forecast no step over 60 mm (the drawn turn moves less a step, not more);
    the nearest today is men.sipcuthome's 56.5 mm.
 5. The head takes what the shoulders leave: men.headturn, men.lookbound, men.headdrawn, men.sip, men.siprelease,
    men.sipease, men.keptin, men.outsidesip, scene.men.heads, scene.men.holds, scene.vince.body-wholestep,
    scene.donnie.body-wholestep: pins may move; which UNKNOWN.
 6. Rows that hold the made file src/scenes/men/sipyaw.rows.json to what is drawn (men.sipease, men.farwrists,
    men.sipcuthome, men.siprelease): the file is NOT made again in the trial; red where a sip's drawn turn moved.
 7. Any other file that draws Vince or Donnie inside the 33 paced steps after a change of action may move a pin:
    men.cutclock, men.emptyhold, men.moneyfar, men.moneyhand, men.restglass, men.resthands, men.rowact, men.seconds,
    men.sipaim, men.sipfan, men.sipway, men.fold, men.lean, men.linewait, men.clips, scene.vince.actions,
    scene.donnie.actions, scene.vince.body, scene.donnie.body. I forecast these PASS as today; named so that a red
    row in one is a forecast missed, said as such, and not a file unnamed.
 Not named, forecast untouched: Sal's rows (scene.sal.*), the faces.* rows, the table.*, join.*, shop.* rows, the
 browser rows. A red row in one of those is mailed at once.

(5) THE COST, printed as read, no table built: (i) the readings of the look (calls of the faces' lookAtTick) a
drawing made alone makes, the most and the mean, on men.pacestep's reads, beside the same count on f0ce806f;
(ii) the rows of men.startcost and men.headcost and men.facereads as they read. FORECAST: the most a drawing rises
from under 20 readings to some hundreds for Donnie (4 a face) and about half that for Vince; the mean over a
read's drawn steps several times today's. Seconds a file: several times today's; UNKNOWN until read.

THE ORDER OF THE READ: tsc; men.pacestep; the print of (c); the six files of (d); the cost; then the other named
files as far as the time to about 3:30 AM MT allows, short files first. Files not reached are said NOT READ by
name; no sum of a whole read is said.

DISK: 1890 MB now. One process at a time. The reads of tonight took the disk to 1,876 at the lowest; I forecast
the lowest of the trial at 1,860 MB or more. The floor of 1,800 holds; a watcher stops a run under it; before a
read I forecast to pass under it I stop and mail.
