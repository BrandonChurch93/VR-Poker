#!/usr/bin/env bash
cd /home/user/workspace/VR-Poker
for n in x ct6 ct5 ct4; do rm -f /tmp/vh/rr/$n.lit; bash pipeline/heads/vince/tripo/scratch/rr_dec8b/rows.sh $n f8447662; date -u +%H:%M:%S >> /tmp/vh/chin/chain.times; done
touch /tmp/vh/chin/chain.done
