#!/bin/bash
# job 1106 queue file (second builder; B5926 (2)): job 1105 found the four folders (faces, scenes, world, core) with look.json and showcase.json bring the tip's rough cells px for px. Here, rough: three of the four at a time (one folder left out each time); then film once with the four folders, to read the film cells against the tip's. A page that does not load is said so.
C=config/look.json,config/showcase.json; R=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder/job_1104_page_folders_difference_in_my_page.sh
TIERS=rough TRIALS="no_faces=$C,src/scenes,src/world,src/core no_scenes=$C,src/faces,src/world,src/core no_core=$C,src/faces,src/scenes,src/world" JOBLOG=job1106 bash $R
TIERS=film TRIALS="four_folders_f=$C,src/faces,src/scenes,src/world,src/core" JOBLOG=job1106 bash $R
