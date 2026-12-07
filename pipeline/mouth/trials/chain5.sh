#!/bin/bash
# chain5.sh: P12T2 (the tongue's normals turned, alone) and P12T3 (P12T2 with tongueDown) on rough, one after the other.
/tmp/mi/slot.sh /tmp/mi/tt.sh P12T2 rough /tmp/mi/sal.P12T2.json > /tmp/mi/tt.P12T2.rough.log 2>&1
/tmp/mi/slot.sh /tmp/mi/tt.sh P12T3 rough /tmp/mi/sal.P12T3.json > /tmp/mi/tt.P12T3.rough.log 2>&1
echo d > /tmp/mi/chain5.done
