# WORDS.B6531: the two controls of R1, with their forecasts, pushed BEFORE the runs

The men's builder, Dec 11, 2026, 2:57 PM MT, under the lead's B6531 (3) (2:55 PM MT): "First two controls of R1, words
and forecast first, one process, your floor: on the tree before the turn, named by its commit, R1 must give the row
of record's own marks and counts night by night; and on a scratch copy with the smallest change you can name that
must turn R1 red, it must read red." Nothing built; no file under src changed; tests/men.joinread not changed; no
row, pin, mark, bar, tick, seed, clock or title changed; F6 stays NOT MET on 4c45e1e9; nothing is called MET by
either control. Emulator's unit rows in Node. Headset: UNKNOWN by name.

FREE DISK before the start: 1859 MB. The runner (b6531/runc.sh) does not begin under 1,810 and stops a run under 1,810.

WHAT I DECIDED, said first: "a scratch copy with the smallest change" I take as a throwaway COPY OF THE TEST with one
change in it, not a changed file under src: B6419 gives src/scenes/vince to a builder you name for that change, and
you have named none. The change is laid in the copy's own wrap, between his body and the faces. The same change
laid in his body itself would be one line of src/scenes/vince/built/man.ts (line 376, the tick of the turn alone);
that is NOT made and waits for your naming if you want it there.

THE TWO RUNS, one after the other, never two at once (b6531/chainc.sh), each copy removed at once after its run:

C2-RED, first because it is short: 4c45e1e9, branch scratch/men_builder-b6344-turn. The copy
tests/zz_b6531_c2.test.ts is R1's (b6394/copyj.py, unchanged) with ONE change (b6531/copyc.py): where his body asks
the turn alone, the ask is passed on and written down for the tick BEFORE (`tick: a.tick - 1`); one line added and
one name changed. Run on two nights only, by the runner's filter "seed (3|2), his whole night": seed 3 (no tick of
the join's read) and seed 2 (92 of them); the other six rows are skipped by the filter, in this throwaway run alone.
WHY IT MUST READ RED: on 4c45e1e9 the row of record (faceAt alone written down) reads his body's ticks other than
his sum's on 34,872 ticks of seed 3 and 22,516 of seed 2, and on 92 of the 92 ticks of the join's read on seed 2. On
each of those ticks the turn alone asks for a tick his whole face does not ask for; moved one tick back, that tick
is still missing from his body's list while his sum's has it.
FORECAST C2-RED: 2 failed, 6 skipped. Seed 3: RED on bar (iv), at least 34,872 ticks. Seed 2: RED on bar (iii),
92 of 92; its print of (iv) at least 22,516. Ticks drawn 101,814 and 71,492; no ask seen on 0. The shoulders' yaw
between the two joins: NO FORECAST (both joins are given the same earlier turn). Length 255 to 290 s.
MOST LIKELY WRONG: the counts being exactly the row of record's and not more; the yaw.

C1-GREEN: feff06f0c357b00aaceb4623856853e7650053dc, the tree before the turn, branch scratch/men_builder-b6235-road.
The copy tests/zz_b6531_c1.test.ts is R1's as b6394/copyj.py makes it from that tree's tests/men.joinread.test.ts
(the file is the same on both trees: the trial changes two man.ts alone). All 8 rows, the seven whole nights.
FORECAST C1-GREEN: 8 passed of 8. Its eight JOINREAD lines (the seven nights and the three together) are byte for
byte the row of record's own on feff06f0 (my raw of this morning, b6248/road.men.joinread.raw.txt, 8 passed, 989 s):
ticks drawn 101,814; 71,492; 122,309; 101,286; 97,596; 73,166; 93,660; asks by his body and by his sum 488,882;
334,558; 573,588; 479,724; 465,130; 337,098; 445,610, the same for both; no ask seen 0; ticks that differ 0; the
join's read on 0, 92, 0, 112, 376, 124, 420 ticks, 0 of them differing; yaw 0. R1's own line: the turn alone asked
0 times by his body and 0 by his sum on every night. Whether the ticks asked WITH the world differ there: NO
FORECAST, no bar. Length 960 to 1,010 s.
MOST LIKELY WRONG: nothing I can see in the eight lines; the length.

BOTH TOGETHER: 1,225 to 1,310 s with two tsc; begun about 2:58 PM they end about 3:19 to 3:21 PM. After C1-GREEN the
tree stands checked out on scratch/men_builder-b6235-road (feff06f0); I say so in the mail.

A result I did not forecast (C2-RED green on either night; C1-GREEN not 8 of 8 or a line other than the row of
record's) is mailed at once.

BESIDE THE RUNS, said here as B6515 asks, all read only and writing nothing under the tree: the wait on the flags
with the clock; df; ls of my flags; and for B6531 (2) and (4), by sum and by file: the read tool, rg, sed, git log,
git show and git grep over src/scenes/men, src/scenes/donnie, src/scenes/vince, src/scenes/table, src/faces, tests
and kit; python3 for sums over src/scenes/donnie/built/head.json. No second vitest, no tsc, no node beside them.
