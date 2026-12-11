# READ.B6531 (men_builder), written 3:19 PM MT Dec 11

Read only. Nothing built, named, offered or laid. Nothing called MET. F6 stays NOT MET on 4c45e1e9.
Disk: 1,859 MB free before each start and at each end, lowest sampled 1,859 (MEASURED).

## Misses
- No forecast was made for the shoulders' yaw in the red control: 520 ticks differ on seed 3 (most 0.008571 rad), 280 on seed 2 (most 0.008343 rad) (MEASURED).
- Decided without the lead: the "scratch copy" of the red control is a throwaway copy of the TEST with one change in the copy's own wrap (the turn alone written down one tick early), not a change in src. A body that truly asks a wrong tick: NOT READ by name.
- The red control ran seeds 3 and 2 only; the other five nights red: NOT READ.

## C1, the tree before the turn (MEASURED)
feff06f0c357b00aaceb4623856853e7650053dc, R1's copy unchanged, 8 rows: 3:02:01 to 3:18:50 PM MT, 1,009 s (forecast 960 to 1,010), EXIT 0, 8 passed of 8.
Its eight JOINREAD lines are byte for byte the row of record's on feff06f0 (diff empty).
R1's lines: the turn alone asked 0 times by body and sum on all seven nights; ticks asked differ on 0; with the world, 0.
Two worlds asked on 147, 106, 162, 123, 128, 95, 126 ticks (seeds 3, 2, 1987, 1, 5, 7, 1988), same by body and sum.

## C2, the red control (MEASURED)
4c45e1e9e9e77f3a02e994aa1014eaa341624388, one change in the copy's wrap: 2:57:36 to 3:01:56 PM MT, 260 s (forecast 255 to 290), EXIT 1, 2 failed, 6 skipped of 8.
Seed 3: red on bar (iv), 36,580 ticks differ in 162 runs, join's read 0. Seed 2: red on bar (iii), 92 of 92; (iv) prints 23,552.

## Throwaway copies, removed at once, git status 0 lines after
tests/zz_b6531_c2.test.ts, tests/zz_b6531_c1.test.ts

## The wrap's change (paper, not made)
tests/men.joinread.test.ts, in the vi.mock of ../src/faces/face, after line 89, four lines added beside faceAt:
    turnAt: (a: Parameters<typeof real.turnAt>[0]) => {
      if (a.man === "Vince") (globalThis as { __joinreadAsked?: number[] | null }).__joinreadAsked?.push(a.tick);
      return real.turnAt(a);
    },
The six bars (lines 185 to 189, 206 to 211) untouched. The row with the change: NOT RUN, NOT READ.
Guard of turnAt = faceAt's head and shoulders: tests/faces.turn-at.test.ts (the faces' tree; no test added).

## Donnie's late push, by sum and by file, no run
As mailed 3:19 PM MT: touch one step (67 ms) late on 11 pile pushes, top over y 0.8975; hand off the stack by step in bounds only, exact mm NOT READ; ways W1, W3, W4, W5, W6 on paper, none built.
