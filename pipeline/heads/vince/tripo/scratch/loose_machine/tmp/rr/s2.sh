#!/usr/bin/env bash
export PYTHONDONTWRITEBYTECODE=1
date -u +%H:%M:%S > /tmp/vh/ls/s2.t0
python3 -B /dev/shm/vh/pk/shaft2.py /dev/shm/vh/pairs/pq film > /tmp/vh/ls/shaft2.pq.film.txt 2> /tmp/vh/ls/shaft2.pq.film.err &
python3 -B /dev/shm/vh/pk/shaft2.py /dev/shm/vh/pairs/pq rough > /tmp/vh/ls/shaft2.pq.rough.txt 2> /tmp/vh/ls/shaft2.pq.rough.err &
wait; date -u +%H:%M:%S > /tmp/vh/ls/s2.done
