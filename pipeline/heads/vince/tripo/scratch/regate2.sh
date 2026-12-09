#!/usr/bin/env bash
cd /tmp/vh; rm -f regate2.done
for L in n m3; do bash /tmp/vh/run_gate.sh /tmp/vh/fl/sh/$L; cp gate.result gate.$L.rd57.result; cp gate.test.log gate.$L.rd57.test.log; done
date -u +%H:%M:%S > regate2.done
bash /tmp/vh/rr/chain9.sh > /tmp/vh/rr/chain9.log 2>&1
