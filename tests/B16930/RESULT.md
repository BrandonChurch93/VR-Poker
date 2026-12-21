# B16930 — Sal's spoken handoff

Base: `6014e28c2245da555f566378dcb454a063e066d0` (lead/join-b16919).
Only tests changed. The command for both logs was
`VRPOKER_REFERENCE_COPY=$PWD/out/work/copies node_modules/.bin/vitest run tests/faces.unvoiced.test.ts`
with a 360-second limit and the repository's verified picture copies. The baseline added only the
same-act diagnostic print; its assertions were unchanged. Log excerpts omit ANSI color codes.

MEASURED: 89/90 before, failed at the seed 1987 busy-then-row count, not the fade bound.
Both runs used the list from disk. Both nights finished (71,057 and 121,132 ticks). Seed 1987
still had two F1.12 instances with incoming lines but neither started on another line. The old
101020 puff was absent, not a missed handoff by the face player.

MEASURED: 91/91 after. The live proof ties Sal's A3.02 and B1.01 to the same slow puff by its
start, mouth plays and non-silent facial performances. Every tick from 9852 through 9923 was
present. B1.01 started at 9858 and the act contributed nothing from 9870 through 9923. The
largest F1.12 handoff step on each night was 0.0228 under 0.0936. The test checks relative
timing rather than requiring those absolute night ticks.

CONTROL, not a second observed overlap: the old A3.01 → B1.01 case at 101020 → 101054 now
uses the actual files back to back, with the first line's start derived from its duration. Its
original start was not part of the old assertion. The replay checks every frame through 101091,
the mouth against a no-act face and the brow's 12-tick easing curve.

UNKNOWN: scoped typecheck. TypeScript rejected positional file arguments with TS5112 before
checking code. The separate CLI diagnostic is not a Vitest failure. No full product suite, render,
production change or deployment.
