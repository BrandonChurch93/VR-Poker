#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
D=/tmp/vin33/WA/b; O=/tmp/mouth-proof/vin33/WA/trace_shell
/tmp/mi/guard.sh || exit 1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier rough --view front --serve $D/probe.rough.aaWidest.glb --points 3150 --out $O --as aaWidestShell > $O/log.shell.txt 2>&1) || echo FAILED shell
/tmp/mi/guard.sh || exit 1
(cd /tmp/wtg30 && node /tmp/mi/trace30.mjs --man Vince --tier rough --view front --serve $D/probe.rough.aaWidest.glb --points 6206 --out $O --as aaWidestHead > $O/log.head.txt 2>&1) || echo FAILED head
echo d > /tmp/mi/trs.done
