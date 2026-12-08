#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# chain4.sh: the first tongueDown trial (P12T1) on rough, after the name of the knob was put right (the first start failed on the fit: the name tongueShade was taken).
/tmp/mi/slot.sh /tmp/mi/tt.sh P12T1 rough /tmp/mi/sal.P12T1.json > /tmp/mi/tt.P12T1.rough.log 2>&1
echo d > /tmp/mi/chain4.done
