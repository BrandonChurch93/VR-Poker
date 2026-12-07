#!/bin/bash
# chain8.sh (B2421's order): after chainv2 (Vince on b29's view before the turn): Sal's rows on 402ebbc50 with P12T3 and bar 1 (chain7.sh), then Vince's row and turn (chainv3.sh).
while [ ! -f /tmp/mi/chainv2.done ]; do sleep 3; done
/tmp/mi/chain7.sh > /tmp/mi/chain7.log 2>&1
/tmp/mi/chainv3.sh > /tmp/mi/chainv3.log 2>&1
echo d > /tmp/mi/chain8.done
