# One hand's script that lifts the bought camera and presses: bars as words, no build (rulings B5234 (5), B5302 (4))

For a played night with a held camera. The first table's find (STATED, its mail of 11:25 AM, Dec 9, 2026): a snap is
heard only for a camera a hand holds; on the line, a held camera's print lands in the player's glass, on his stack or
on the floor.

## What stands today (read in the source at the chain's tip 93ed14fd; nothing run for this file)

- The camera is a thing of the table: a box 120 by 95 by 134 mm, 0.45 kg, lens toward its own +z, taken by the whole
  hand (grip "fist") (src/scenes/table/kinds.ts). It is served at (0.21, 0.13) on the felt, or at one of three other
  places (serve-places.json). tests/hands.take-standing.test.ts takes it with the scripted hands today.
- The shop hears a snap (src/shop/hears.ts) on the tick the index finger of the source's own input closes (pinch at or
  over 0.7) after it has been open (at or under 0.4) while the same hand held the camera settled in its grip
  (gripBlend 1). The closing that took the camera is no press.
- The scripted hands have no step that does it. The steps are wait, take, put, toss, drop, knock, look, show, pull,
  rest, watch and press, and press is for the watch's three items alone. A scripted hand that holds by the fist gives
  the input pinch 0 for as long as it holds. So on a scripted night a held camera is never pressed: 0 snaps.
- The hand as drawn does not show the index closing on a held thing: world.hands[side].pinch is the lower of the
  input's and the grip's (src/hands/system.ts), and the fist's is 0.
- A snap is "at a man" for the shop when the camera is within 0.4 m of the middle of his head as drawn (HEAD_REACH_M).
  From the layout's numbers the player's seat is 1.24 m from Vince's and Donnie's seats and 1.76 m from Sal's, and the
  reach written on picture T is 0.6 m. UNKNOWN until run: whether any lifted pose of the arm brings the camera within
  0.4 m of a head. If none does, every snap from the seat is heard with no man (the shop's note "no_man_in_frame":
  the shot's three sounds and a print, no row for a man).
- The print is the table's: made on the tick after, 5 mm off the end of the camera's longest side nearer the player,
  at the camera's height, let go with no speed (src/scenes/table/bought.ts). It then falls by the things' own rules.
- A second snap inside 3 seconds of the first is refused by the shop ("flash_recharging").

## The kind, as words

One new step of the scripted hands, used by one new script and by no line that stands: `work` = while the hand holds a
thing by the fist, the index's input closes for a set time and opens again; the hold is not let go. The script:
take the camera (from over it, as today) with the hand on its side of the table, lift it to a set place before the
chest with the lens toward the man asked for (or the table's middle), work it once, wait, set it down where it stood,
rest. The other hand stays at rest unless the lead rules form (b) of (C6).

## Bars (numbers marked "mine" are offered, the lead's to set; each is read by a test that is red first, B3584)

- (C1) Held: from the tick the grip is settled to the tick of the let-go the hand holds the camera on every tick. The
  take pushes it no farther than tests/hands.take-standing.test.ts allows today; that test green, untouched.
- (C2) One press, one snap: over the script the shop hears as many snaps as the script works the camera, each on the
  tick the index closes; none at the take, none at the let-go. Each snap gives camera.shot, camera.print and
  camera.charge once.
- (C3) No refused press: the script never works the camera inside the shop's recharge time of the last snap; a run of
  the script holds no "flash_recharging".
- (C4) The lens: at the press the camera's +z points at the middle of the asked man's head as drawn within 10 degrees
  (mine), and the camera's own up stands within 10 degrees of upright (mine). With no man asked: at the table's middle.
- (C5) The man named: MEASURED first, no bar until then: for each man, the least distance from the camera at the
  press to his head. If it is over 0.4 m for a man, the snap names no man by the shop's rule; that goes to the lead as
  a find for the shop's rule with the distance, and nothing of the shop's is changed by me.
- (C6) Where the print comes to rest. Bar: flat on the felt on the player's side of his line, touching no other
  thing, not in the glass, not on a stack, not on his cards, not on the rail, not on the floor: on seeds 1987, 2, 5
  and 9, 4 of 4. Two forms, one to be ruled:
  (a) the script alone chooses where the camera is at the press, so that the point where the print is made stands
      over felt that is clear by the print's half diagonal (69 mm) of every thing's outline;
  (b) the other hand takes the print as it comes and lays it on a named clear place.
  If neither holds the bar with the table's rules as they stand, the numbers go to the lead and nothing of the
  table's is changed by me (B1829).
- (C7) The finger seen: at the press the drawn index's tip moves at least 8 mm (mine) toward the camera's top and
  back, and no finger's solid enters the camera's box (the grip's own clearance, 0 mm or more). Today it would move
  0 mm: this row is red first.
- (C8) The way: on the lift and the setting down the hand and the camera clear every solid by the script's own
  rule; the table records no hit of the camera on anything; every other thing on the table rests within 1 mm (mine)
  of where it stood.
  NOTE (ruling B5320 (4)): the row reads the player's things and nobody's things on his side of the table. The men's
  things are out of it, since the men play on while the hand works: MEASURED on the red test 757b2b31, stack.Sal.14
  went 413.3 mm on seed 1987 and 351.5 mm on seed 5, stack.Donnie.14 338.2 mm on seed 9, each a man's own bet.
- (C9) Set down: the camera stands again within 10 mm of where it stood and within 5 degrees of upright (both mine);
  the hand comes back to rest in the rest pose as B3142 (5) left it, to the last number.
- (C10) Nothing else moves: line_ticks for seeds 1987, 2, 5 and 9 as they stand (B1105, B1116: the new step draws no
  number from the stream on a night that does not use it); the let-go as it stands (B2910 (4)); tsc 0; the hands'
  group with nothing red beyond the rows red by name; the four alone; no file of the table's, the shop's, src/core
  or the light's changed; vite.config.ts changed only if the test is a browser test.
- (C11) Time: the script's whole time with one press, from the reach to the hand at rest: MEASURED first, then a bar.

## UNKNOWN, said before any build

- Which hand: the camera's first place (0.21, 0.13) is on the player's right; the test that takes it today uses the
  left hand.
- Whether a played night lets the hands lift a thing while a move of the game is asked (the move reader's rules).
- Who calls the script on a played night (the night's player buys nothing today).
- What the men do at a snap with no man named.

## Rulings since (B5312, B5320)

- (C6): form (a). The hand: the right. The offered numbers stand as the bars and none moves after a build.
- Who calls the script: the hands' own test, with the scripted hands' `add`.
- NOT BUILT, kept as a note: the way the whole hand's script would call it on a played night is one more option on
  `playerHands` (src/hands/player-script.ts: PlayerHandsOptions, and `think`, which would lay the camera's lines at
  a named step when the hands are idle and the right hand is empty), passed by whoever makes the night's hands
  (src/capture/worldtake.ts line 128, read only for the hands, B794). A night that does not pass it draws no number
  more and lays no line more.
- (C5), a find passed to the shop by the lead: MEASURED on the red test, the camera held up before the chest stands
  0.830 to 0.885 m from Donnie's drawn head, 0.979 to 1.037 m from Vince's, 1.060 to 1.075 m from Sal's, against the
  shop's 0.4 m.
