#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain6.sh: P12T3 on film (fit, plain stills, laugh's mask, the tongue's top row), then the rows on 402ebbc50 with P12 on film.
/tmp/mi/slot.sh /tmp/mi/tt.sh P12T3 film /tmp/mi/sal.P12T3.json > /tmp/mi/tt.P12T3.film.log 2>&1
echo d > /tmp/mi/chain6a.done
/tmp/mi/slot.sh /tmp/mi/j34rows.sh P12 film > /tmp/mi/j34rows.P12.film.log 2>&1
echo d > /tmp/mi/chain6.done
