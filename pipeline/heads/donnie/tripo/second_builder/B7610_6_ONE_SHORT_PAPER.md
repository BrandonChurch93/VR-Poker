# B7610 6: his one line as a served text; my forecast (no start)
(written 3:49 AM MT Dec 13; zero starts; ONE read of his section 6 (iii))

The second builder of Donnie's head. No start, no draw, no line under
src, config or tests; no approved copy opened. Nothing here is MET.

## Misses first

1. BY MY RECKONING HIS LINE AT 0.20 CLIPS MORE OF THE CHEEK THAN THE
   WRAP AT 0.5 DID: 803 px (760 by my other rule) against 719, and 466
   as it stands. The lead carries his band "at or under 719, upper end
   roughly 0.15 to 0.25 or lower"; my reckoning puts 0.20 over it and
   0.15 near it (694; 627). It is a reckoning, not a measure, and my
   reckoned clip counts have fallen both ways before.
2. The reckoning's model is ONE direct light per px. The cheek has two
   of his own (top, fill); the lamp's and the other men's spots take the
   wrap too and are not in it. Its one check: the wrap at 0.5 reckoned
   back gives 694 clipped where the still has 719 (25 under).
3. The PATCH's forecast is wide. As shipped the light does not reach
   1,421 of its 2,011 px, so its strength there is not known: taken as
   the patch's own lit px (0.12) the level comes to 0.2195, taken as the
   cheek's (1.2) to 0.1819.
4. uHeadWrapScale is min(1, now.lamp); now.lamp at count 190 is NOT
   READ. If it is under 1 the reach is under 0.20, shipped and his both.
5. To read one section I wrote his whole paper to scratch, printed his
   headings' places (line numbers, 14 letters each) and lines 46 to 52
   alone, then removed the copy but for those seven lines.

## (iv) Can his line be served as my four texts were: YES, by file

His line (his paper at dee6f4d74, line 51, quoted as his):
float hw = 0.20 * uHeadWrapScale; ... / ( ( 1.0 + hw ) * 1.05 ) ...
It differs from the shipped 1511 in two places of one string:
"HEAD_WRAP_W" becomes "0.20"; "( 1.0 + hw ) * ( 1.0 + hw )" becomes
"( 1.0 + hw ) * 1.05". One regular expression takes both
(b7610_env.sh, run L20). By file on the join's lights.ts: found once;
line 1511 after it equals his line 51 byte for byte (355 letters);
one line changed. lights.ts is the same file on my tree 0743e0b4e and
on his commit (git diff: 0 lines). Line 890 stays 0.05, so the block is
still laid in (its gate at 1506 needs the value over 0).
What stands in the way: the tool changes the SERVED text, which is the
file after the server's rewrite; whether the string's letters stand
there as in the file is not proven for 1511 (it held for 890, 989, 969
and 1092). My expression allows any letters between the two places.
If it is not found once, the tool draws no still and the start is spent.

## (i) Forecast for that one still (reckoned in brackets)

| set | level | H | times P3's | clipped |
|---|---|---|---|---|
| A, as it stands, PATCH | 0.1353 | 3.6954 | 2.06 | 0 |
| A, as it stands, CHEEK | 0.5597 | 1.9404 | 1.07 | 466 |
| his line, PATCH | 0.170 to 0.230 (0.2195; 0.1819) | 2.85 to 3.25 (2.9233; 3.1460) | 1.59 to 1.81 | 0; falls on over 5 |
| his line, CHEEK | 0.62 to 0.69 (0.6556) | 1.75 to 1.87 (1.8098) | 0.96 to 1.03 | 720 to 900 (803; 760) |

Each part FALLS outside its range. I say the cheek clips OVER 719; that
falls at 719 or under. Reckoned by reach, cheek clipped (two rules) and
the patch's times P3's: 0.10: 570, 473, 1.88; 0.15: 694, 627, 1.74;
0.20: 803, 760, 1.63; 0.25: 886, 865, 1.55; 0.30: 949, 939, 1.48.
Why it clips: his line dims no px (the peak holds) and lifts every px
that faces the light less than fully; the wrap at 0.5 dimmed the
front-facing ones by 30 percent and still clipped 719.

## (ii) Seconds and memory

ONE launch, one run (b7610_start.sh, parsed only, NOT RUN): low 108 s,
high 125 s; the bound 25 percent over is 156 s. Before it: pgrep 0,
memory 4,900 MB or more, root 1,640 MB or more, else NOT LAUNCHED.
Memory's least: 2,150 to 2,400 MB. Each FALLS outside.

## (iii) My stop rule

The tool stops itself when memory available or root free is under
1,600 MB (read once a second); the run stops at 150 s from its start;
the launch at 145 s; the command at 156 s. Alone, one foreground
command, poll only; no retry.

## Guard

B7610 4 carries his band's upper end as "roughly 0.15 to 0.25 or
lower": his reckoning; mine differs (miss 1). Hashes, counts and names:
nothing differs; his section is lines 46 to 52, his line is line 51.

Records: b7610_reckoning.reads.json, b7610_reckoning.E1p2.reads.json;
tool b7610.driver.py; b7610_env.sh; b7610_start.sh.
