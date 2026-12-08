#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain2.sh (B2393): after chainrows.sh was stopped behind its first job: the rough rows of P12 and P10 on 402ebbc50, the third kind of sheet j34's lot 2
# (P12D, one step darker than H3's shade) fitted and drawn plain on both tiers, then the film rows of P12H, P12 and P10, then P12D's rows. One job after another.
S=/tmp/mi/slot.sh
$S /tmp/mi/j34rows.sh P12 rough > /tmp/mi/j34rows.P12.rough.log 2>&1
$S /tmp/mi/j34rows.sh P10 rough > /tmp/mi/j34rows.P10.rough.log 2>&1
for t in rough film; do $S /tmp/mi/j34r.sh P12D $t /tmp/mi/sal.P12D.json /tmp/pieceR plain > /tmp/mi/j34.P12D.$t.log 2>&1; done
$S /tmp/mi/j34rows.sh P12D rough > /tmp/mi/j34rows.P12D.rough.log 2>&1
for n in P12H P12 P10 P12D; do $S /tmp/mi/j34rows.sh $n film > /tmp/mi/j34rows.$n.film.log 2>&1; done
echo d > /tmp/mi/chain2.done
