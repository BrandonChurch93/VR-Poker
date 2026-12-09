#!/usr/bin/env bash
cd /tmp/vh; rm -f regate.done
for L in x m3; do bash /tmp/vh/run_gate.sh /tmp/vh/fl/sh/$L; cp gate.result gate.$L.r910.result; cp gate.test.log gate.$L.r910.test.log; cp gate.tsc.log gate.$L.r910.tsc.log; done
date -u +%H:%M:%S > regate.done
