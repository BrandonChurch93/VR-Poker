#!/bin/bash
# relq8f.sh: let q8d.sh go (Vince's bar 1 stills) once q22.sh is through, so that one thing runs at a time
while [ ! -f /tmp/mi/q22.done ]; do sleep 5; done; rm -f /tmp/mi/hold.q8
