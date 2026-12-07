#!/bin/bash
# killq8e.sh: when q8e.sh's probes are done (q8.film.done) it stands in its hold; it is stopped there and q8f.sh draws in its place
while [ ! -f /tmp/mi/q8.film.done ]; do sleep 2; done
sleep 2; pkill -f "q8e.sh"; echo "q8e stopped at $(date +%H:%M:%S)"
