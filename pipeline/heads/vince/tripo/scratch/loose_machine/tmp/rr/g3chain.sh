#!/usr/bin/env bash
rm -f /tmp/vh/rr/gate3.*.done /tmp/vh/rr/g3chain.done
bash /tmp/vh/rr/gate3.sh u /dev/shm/vh/pairs/u
bash /tmp/vh/rr/gate3.sh f105 /dev/shm/vh/pairs/f105
touch /tmp/vh/rr/g3chain.done
