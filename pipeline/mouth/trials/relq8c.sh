#!/bin/bash
# relq8c.sh: let q8d.sh go (Vince's bar 1 stills) once q20.sh is through, so that one thing runs at a time
while [ ! -f /tmp/mi/q20.done ]; do sleep 5; done; rm -f /tmp/mi/hold.q8
