#!/bin/bash
# band_dark_rise.sh -- ADDED AFTER the four runs of band_dark_read.py were read (so: no test, nothing written before its number; no bar). From
# the lines "on BOTH / PAINT / LIGHT" of each output it takes, by awk, the middle of the skin q and the middle of the q of the px next over the
# line, and prints their difference beside the 2.0 that the band's rule asks. It reads four text files and writes nothing. No line is cut.
for o in bdr_close_rough bdr_close_film bdr_seat_rough bdr_seat_film; do
  grep -E "^    on (BOTH |PAINT|LIGHT):" /tmp/vh/u1/$o.out | awk -v o=$o '{n = split($0, p, "|"); split(p[2], s, " "); split(p[3], t, " "); sk = s[length(s)] + 0; nx = t[length(t)] + 0; printf "%s | on %s | the skin q, middle %.1f | q of the px next over the line, middle %.1f | the second less the first %.1f (the rule asks 2.0 or more, px by px)\n", o, $2, sk, nx, nx - sk}'
done
