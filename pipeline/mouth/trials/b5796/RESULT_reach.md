# RESULT_reach.md: how far the seat's eye can move in the game, by the page's own code (B5796 (2)). Written 4:07 AM MT, Dec 10 (the clock's print)

Words at bdb22c02 before any search. By search and reading alone: no run of the page, no browser, no draw, no build, no fetch. The tree read: my
branch's working tree on root, src/ as last changed at 94c82264 (tree of src/ b11cbd24). main's tip on origin reads 4870e697; its objects are
NOT on my machine and I fetch nothing (B5244), so whether main's src/ differs from what I read is UNKNOWN by name.

## THE RANGE, road by road (MEASURED by file and line)
**The eye is the world's head.** src/capture/gamescene.ts:96-99: with no named view the camera's place is `world.hands.head.p` and its turn is
`head.q` (or, for a head not turned, the way of room.v1). src/hands/system.ts:610-613 takes the head from the hands' source each tick as given:
no clamp there but "finite and within 1e6 m" (system.ts:128-135). Which source: src/capture/api.ts:129: the headset's while a session runs, else
the mouse's, else a still one.

| the road | the eye's PLACE | the eye's TURN | by which input | file and line |
|---|---|---|---|---|
| THE PAGE (mouse hands) | does NOT move: fixed at (0, 1.20, 0.90) m: 0 mm on each axis | yaw -60..+60 degrees, pitch -30..+30 degrees | a drag of the mouse on empty space (a press that grabs nothing begins it, the release ends it) | src/hands/sources/mouse.ts:116 (`headAt`), :145, :350-352 (the clamps), :367, :370, :551; src/hands/mouse-keys.json:26-27 (60 and 30); config/showcase.json:617, :620 (tableDiameterM 1.2, eyeHeightM 1.2) |
| A HEADSET session | the headset's own place in the room's space: NO LIMIT IN THE CODE (only "finite and within 1e6 m") | the headset's own turn, no limit | the head itself (WebXR's viewer pose, space "local-floor") | src/hands/sources/tracked.ts:106-113 (`headFromXR`), :62; src/core/headset.ts:21, :29, :155-156; src/capture/api.ts:129, :263-271 (`drawHeadset`: `g.aim(null, world, ...)`) |
| ... where the room is put under the head | at sitting down, and again at the press "watch.seat", the room is moved and turned about the upright axis so the head is exactly at the seat's eyes (0, 0.74 + 0.46 = 1.20, 0.90) | | the watch's "set my seat again" | src/core/headset.ts:61 (`seatEyes`), :71-79 (`seatFromHead`); src/capture/headset.ts:67-76; src/capture/api.ts:347-351; config/showcase.json:618-619 |
| THE MADE-UP PLAYER (a script) | fixed at the same place; behind the flag `?handsReach=1` (off unless asked) his head leans after the hand that reaches, 0.35 m at the most | by the script | a flag in the page's address | src/hands/sources/scripted.ts:332 (`headNow`); src/hands/reach.ts:15, :46 (`leanMostM: 0.35`) |
| CAPTURE's free camera and named views | any place and aim handed to it | | the capture interface, not an input of play | src/capture/api.ts:163, :297-306, :556-558; src/capture/gamescene.ts:83-88 |

Beside, from the code's own words: src/main.ts:340: "Never run on a headset: proven in the emulator only." So the headset road is in the code
and has not been run on a headset by that line's word (STATED there; I have not run it either).

## So, by the words written before the read (WORDS_reach.md)
**"The code lets the eye reach 0.15 m or more to the left" is MET, on the headset road alone:** it moves the eye's place and has no limit in
the code. On the page with the mouse it is NOT reached: the eye's place does not move at all, it only turns. How far a seated player leans
is not in the code; the config's only length of that kind is seat.reachM 0.6 (the hand's reach, config/showcase.json:621).
My forecast held: the page only turns the eye; the headset road is there with no limit.
By B5796 (3) I go on to the one lining triangle; the three rows are NOT written as out of the game's eye's reach.

## A find I did not look for, for the lead to weigh (MEASURED by file; no claim, no change)
The code's seat eye is **(0, 1.20, 0.90)** on every road above. The eye of my draws and lays, "seat 1's camera", is **(0, 1.25, 0.898)**
(pipeline/mouth/proof.mjs:65 `SEAT_EYE`; drawlit94c.sh's `--cam 0,1.25,0.898,-0.859,1.23,0`, the head's builder's camera by that file's own
words). It stands 50 mm above the code's seat eye and 2 mm nearer. src/scenes/table/layout.ts:70 gives the seat's place on the floor as
(0, 0.898). Every read of mine "from seat 1's eye" is from that camera, not from (0, 1.20, 0.90); none of my five other eyes was at 1.20 m
high either (they were at 1.10, 1.25 and 1.40). What my rows read from the code's own seat eye is UNKNOWN by name; I read no other eye
without the lead's word (B5796 (4) spoke of the time before this mail; I ask rather than take it).
Also: on the page the eye TURNS up to 60 degrees to either side and 30 up and down. A turn does not change which part stands before which
from one place, so the lay's counts do not change by it (STATED: a sum of geometry, not read by a tool); the picture's edge and the px size
of a part do.
