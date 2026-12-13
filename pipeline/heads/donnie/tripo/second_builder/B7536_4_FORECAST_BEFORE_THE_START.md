# B7536 4: the forecast, the bound and the tools, pushed BEFORE the one start

Donnie's head's second builder, 12:40 AM MT, Dec 13. Nothing has been
started. One tool (b7536.driver.py, pushed first at be8a17696) has run once
over kept still A alone, 1.3 s, to reckon the numbers below; record
b7536_reckoning.reads.json.

## My misses first

1. B7536 4 asks "how many of the 2,011 and of the 1,061 px clip". My paper
has the CHEEK as a set of 1,527 px; 1,061 is how many of them are unclipped
as it stands (466 already clip). I forecast both: of the 1,527, and of the
1,061.
2. The command is B7522's to the letter but for the numbers 0.8 and 1.2 and
two labels (RUN_X_RULING "B7536 4", the two WHAT lines): the same folder
/dev/shm/s1/b7515, the tool's wall 280, timeout 293, inside the bound of
300. So that the start does not write over B7522's two stills and record, I
first rename those three files in my scratch folder, putting b7522. before
each name. Nothing else is touched.
3. The cheek's reckoning is NEW (not in B7532's paper): set on run X's 1,266
clipped alone, a = 0.1806 per unit of m (0.515 of the patch's 0.3505). It
counts 374 clipped as it stands where 466 are drawn: its counts run LOW by
about 92.
4. The reckoning lays the same level on every px. With the clipped left out
it was badly off at m 2: it gives PATCH over CHEEK 0.9254 where X drew
1.4361, because the px left are in truth the least lit. So my forecast for
"clipped left out" leans above the reckoning, by judgment.
5. The texts are checked by file only (found once; Donnie's fill 1.504 and
2.256, Sal's and Vince's untouched); as served these two are NOT TRIED.

## The start (B7536 4), one, alone, no retry

```
. ./b7536_env.sh && timeout 293 node one_start_runs_X_then_Y_one_text_each.tool.mjs \
  /tmp/w/j3 /dev/shm/s1/b7515/rest film 280 night.later 3 100 600 60 \
  0,1.2,0.9 0.79,1.25,0 70 "" X,Y
```

Run X: his fill moved, times 0.8. Run Y: times 1.2. It writes
rest.X.film.night.later.s3.t190.png, rest.Y.film.night.later.s3.t190.png and
rest.record.json in /dev/shm/s1/b7515. pgrep and memory are read first; no
start under 3,300 MB available; while it runs, one foreground command, poll
only. It ends by itself (wall 280) or by timeout at 293; the bound is 300.

## Forecast

Seconds: low 195, high 240. Memory's least 2,100 to 2,450 MB. The read: low
1, high 6 s.

```
                                   run X (0.8)           run Y (1.2)
                                   reckoned  forecast    reckoned  forecast
PATCH px clipped, of 2,011              0    0 to 150       246    150 to 450
CHEEK px clipped, of 1,527            873    750 to 1,050   997    880 to 1,150
CHEEK px clipped, of the 1,061        407    300 to 600     531    420 to 700
PATCH red over green, all px       2.1953    2.05 to 2.35  1.9234  1.85 to 2.00
CHEEK red over green, all px       1.7548    1.70 to 1.85  1.6821  1.62 to 1.78
PATCH over CHEEK, all px           1.2510    1.1 to 1.4    1.1435  1.0 to 1.25
PATCH over CHEEK, clipped left out 1.1551    1.0 to 1.3    1.0326  0.9 to 1.2
PATCH level before tone            0.4157    0.37 to 0.46  0.5549  0.50 to 0.61
```

Px beyond his head: lit from column 421 on, as in B7522, by fewer levels;
none left of it.

## Which print makes my reckoning FALL

- Run X: more than 150 PATCH px clipped; or PATCH red over green (all px)
  outside 2.08 to 2.31 (5 percent about 2.1953); or the PATCH's level before
  tone outside 0.37 to 0.46.
- Run Y: PATCH px clipped outside 150 to 450; or PATCH red over green
  outside 1.83 to 2.02 (5 percent about 1.9234); or the level outside 0.50
  to 0.61.
- "Unclipped, the patch reads 2.05 at least" FALLS if run X has 20 px or
  fewer clipped and the patch reads under 2.05. With more than 20 clipped in
  X that line is NOT TESTED.
- "P3's 1.7922 only with clip" FALLS if either run's PATCH (all px) reads
  1.7922 or less with fewer than 100 px clipped.
- The cheek's reckoning FALLS where its clipped count lies outside its band.
- A band of mine that fails while the reckoning's own test holds is a fall
  of the BAND, said apart.

## If it cannot be done

A text not found once as served draws no still; an exit other than 0, or a
stop at the bound: I mail at once; no retry; no second start.

It tests a reckoning and shows no mend. No road is chosen. The patch stays
FOUND, NOT MENDED. No bar MET.
