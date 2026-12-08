#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker && bash pipeline/mouth/build.sh sal b09bcdfe52a3adfe6f39c46996284419596c6aed > /tmp/mi/b4.log 2>&1; echo "exit $?" >> /tmp/mi/b4.log; echo d > /tmp/mi/b4.flag
