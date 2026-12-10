#!/bin/bash
# job 1097 (second builder; B5910 (2)): the swiftshader parts on the tip, by rows_on_the_tip_parts_for_jobs_1096_and_1097.sh.
# PARTS in the environment names them; by default all seven.
JOBLOG=job1097 bash /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/rows_on_the_tip_parts_for_jobs_1096_and_1097.sh ${PARTS:-named.ss held.ss laughr.ss ear.ss laughf.ss cards.ss}
