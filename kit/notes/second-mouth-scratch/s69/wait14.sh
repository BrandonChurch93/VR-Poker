#!/bin/bash
# SCRATCH: after the tree's film rows by both outlines are in, trials g17 g18 (build, node-outline rows)
until [ -s /tmp/slit/pg_treeFP.log.done ] && [ -s /tmp/s69/q14.done ]; do sleep 5; done; bash /tmp/s69/q13.sh g17 g18; echo ALLDONE > /tmp/s69/wait14.done
