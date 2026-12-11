# B6442 (4): the yaw on top about the start of "take the keys", nights 14 and 27: WORDS AND FORECAST BEFORE THE RUN
sal2, written 12:52 PM MT, Dec 11, 2026. Read only, by print, on scratch; no src line changed; turns no row; names nothing.

## What is read

Tree: the trial d13ae142 with keysend.ts of 7ed25e2f laid in the working tree (the tree the 57.9 mm was measured on), rough. One scratch test
(zz.b6442.e, never on a branch of record), one process, once a night, nights 14 and 27.
By file (MEASURED: `git show d13ae142:src/scenes/sal/built/man.ts` lines 1039 to 1048, 1953, 1989, 2070 to 2081, 2355;
`git show d13ae142:src/faces/face.ts` lines 84 to 92, 168, 308): the yaw laid on his chest on top is `face.shoulders.yaw + takeYaw`;
`takeYaw` is set for the take-off plan alone (0 in the keys' part); `face` is the answer of `faceAt` (src/faces/face.ts), whose
`shoulders` is `lookAtTick(world, man, tick, config, seat, numbers, appliedLook).shoulders` with `tick` laid on the face's own grid of steps.
So the inputs it can step from are: the world (his action and whom he looks at), the tick (a new step of the face's grid), the seat (where his
eyes stand and where the posed head points, read before the face is laid on), and the rest (the row's file, the body's told numbers, the head's
numbers).
The test wraps `faceAt` (vi.mock of src/faces/face: the same function, its inputs and its answer written down on every call of a drawing),
draws every tick from keys_lost to age 8, and prints for ages -8 to 8: the shoulders' yaw as drawn, every call's tick and yaw, the seat, the hold.
Then, for the tick before the action and its first tick, it asks the same function again with one input of the first tick laid into the tick
before's inputs, one at a time (and the other way round), and the same for the world's parts and for each differing field of each man's slice.

## Forecast

1. On both nights the shoulders' yaw as drawn steps between the tick before and the first tick by 2 to 6 degrees, toward 0; on no other pair
   of neighbouring ticks from age -3 to age 3 does it step (the first tick of the action is a tick of the face's grid: 29,472 and 29,700 are
   whole fours).
2. The two nights' steps are within 0.5 degree of each other in size (the hold's move by that line fell by 26.5 mm on night 14, 84.4 to 57.9,
   and by 25.1 mm on night 27, 27.5 to 2.4): a turn held to a most per step, not a jump to a place. Least sure.
3. From which input: the world's men.Sal slice alone gives the whole step within 0.2 degree (his action's change from "pull in the pot" to
   "take the keys" changes whom or what he looks at); the seat alone gives under 0.5 degree; the tick alone gives under 0.5 degree. Least sure
   between the world alone and the world with the tick together.
4. Night 14's yaw goes on stepping toward 0 at age 4 and age 8 by like steps; night 27's stands within 0.5 degree of 0 from the first tick on.
5. Asked again from the written inputs, the function gives the yaw as drawn within 0.01 degree on both ticks (if not, the written world is
   not a whole copy and line 3's read does not stand: said so).
6. Runs 12 to 25 s each; root's free MB at each start 1,562 or more (B6442 (2): under it, no start), each run's low 1,555 or more; logs and
   prints under /dev/shm.

Found, not mended; no line changed; nothing named, offered or laid. No look is claimed.
