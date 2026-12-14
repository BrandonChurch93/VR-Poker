# B7802 (xvi): what I would need from the men's builder to sum the way WITH A HAND. A list for the lead to carry; no mail to him; no file of the men opened.

## WHAT THE TABLE'S FILE SAYS IT TAKES (src/scenes/table/handsteps.ts on 8f1ae744, read by me)
 - The table asks a seat's giver (registerHandSteps, l.115) for the steps of one move and takes what it gives: touch, letGo, holdAt(tick), and arriveBy where given. A seat may also register a namer (registerTouchTick, l.135) that names touch, letGo, holdAt and cutAt anew on a tick with the world before it (NamedTouch, l.126 to l.131; stacks alone, l.143).
 - The move it is asked with (keyOf, l.167): seat, kind, thing, first, nth, of, action, variant, actionSince, from, to, top, ride.
 - placeOnMove (l.296 to l.313): the piece STANDS at `from` to the touch; RIDES at holdAt(tick) plus where it lay from the hold at the touch (inHold, l.284); from the let go it GOES on a straight line to `to` (goAt, l.253), its first step 50 mm (l.97), slowing, in goTicksBy's counts (l.263).
 So with the hand the drawn way is whole once touch, letGo, arriveBy and holdAt are known for each piece. `from` and `to` are the table's own and I have them by sum.

## THE FILES (the men's; named as my paper 45.169 holds them, STATED there, not opened by me)
 - src/scenes/men/reach.ts: Vince's and Donnie's giver (registered at l.1,192; its first line l.1,054; PUSH_KINDS l.58: ante, bet, call, raise).
 - the file that registers the touch namer for a seat, if any does: its name is UNKNOWN to me.
 - Sal's giver: his scene's file; its name is UNKNOWN to me (tests/scene.sal.handsteps.test.ts stands for it).

## THE NUMBERS, for ONE PUSH OF FIVE STACKS (an ante, bet, call or raise) by each of Donnie, Vince and Sal, the move's first tick counted 0, for each piece nth 0 to 4 of 5
 1. touch and letGo, in counts; arriveBy where the giver gives it; and the namer's touch, letGo and cutAt where a namer names them anew.
 2. holdAt(tick): x, y, z in the table's own frame on every count from the touch to the let go (or at the touch, at the let go, and every 4th count between), after the namer's holdAt if there is one.
 3. whether the five ride ONE hold together or one after another; and move.ride (metres a count) where it is set.
 4. for one piece of each seat, the `from` and `to` the giver was asked with (to check my sum's places against the table's own: 6 numbers a seat).
 5. for a move the giver gives NO steps (a top up; a push seen late): the count his action is written (mvKnown) after the move's first, which is where aloneSteps (handsteps.ts l.456) has the piece go alone from.
 6. whether three men are ever given a push on ONE count in a night (the antes), or always one after another, and the least counts between two men's pushes: my sum of (xv) turns on it.

## OR INSTEAD OF 1 TO 5, ONE KEPT PRINT (needs no number from inside the giver)
 For one push of five at each of the three seats, on every tick and for every piece of the push: the reader's answer in the form tests/table.touchtick.test.ts l.108 prints already (tick, id, part, hidden, p, q), and the places and levels of the stacks that lie in the pot on the push's first tick. If the men's builder holds such a print from a start of his own, its commit and path are enough.

## WHAT I WOULD THEN SUM (by sum, weak; forecast first)
 The same two numbers as on the world's way (a piece on its way in a piece that lies; two pieces both on their way), for the ride and for the going after the let go, at today's gap and at the gaps of (xv).
 Nothing named, offered or laid. No bar MET.
