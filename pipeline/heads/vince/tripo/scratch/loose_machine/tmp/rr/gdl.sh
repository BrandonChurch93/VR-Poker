#!/usr/bin/env bash
date -u +%H:%M:%S > /tmp/vh/rr/gate2.dl.t0
bash /tmp/vh/rr/gate2.sh dl /dev/shm/vh/pairs/dl > /tmp/vh/rr/gate2.dl.out 2>&1
date -u +%H:%M:%S > /tmp/vh/rr/gate2.dl.t1
