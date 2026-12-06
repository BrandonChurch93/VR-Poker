#!/bin/bash
# Every candidate head of sheets F to K, as the exact change to pipeline/blender/sal/sal.json at eb597495 (head_builder_ten, 2 Dec 2026).
# NONE IS COMMITTED TO sal.json. Each line builds one in its own scratch tree (the repo's sal.json is not touched) into out/work/h10/<tag>/.
#   bash pipeline/blender/look/trials/candidates.sh <tag> [<tag> ...]      (22 to 39 s each; run from the repo's top)
# The numbers were read back from the trees the heads were built in, not from memory. The sha256 of each head is in candidates.md.
# The "why" texts do not change the head's bytes (MEASURED on g1: the one command with other texts gave the same sha256).
set -e
B=pipeline/blender/look/trials/tb.sh
for t in "$@"; do case $t in
  g1) bash $B g1 'shapeOps/cheekSquint*/1/radius=[0.007,0.012,0.01]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"pouch","at":[0.032,-0.01,-0.014],"radius":[0.017,0.012,0.007],"move":[0,-0.003,0]}' ;;
  f1) bash $B f1 'shapeOps/cheekSquint*/1/radius=[0.01,0.012,0.01]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"lid middle","at":[0.032,-0.012,-0.011],"radius":[0.007,0.012,0.008],"move":[0,0,0.0015]}' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"pouch","at":[0.032,-0.01,-0.014],"radius":[0.017,0.012,0.007],"move":[0,-0.003,0]}' ;;
  T1) bash $B T1 'restMix/eyeBlinkLeft=0' \
      'restMix/eyeBlinkRight=0' ;;
  T4) bash $B T4 'restMix/eyeWideLeft=0.25' \
      'restMix/eyeWideRight=0.25' \
      'restMix/eyeBlinkLeft=0' \
      'restMix/eyeBlinkRight=0' ;;
  n1) bash $B n1 'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' ;;
  m2) bash $B m2 'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' ;;
  m3) bash $B m3 'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.002]}' ;;
  p1) bash $B p1 'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: a pouch under the lid","at":[0.032,-0.012,-0.017],"radius":[0.016,0.012,0.006],"move":[0,-0.003,0]}' ;;
  b3) bash $B b3 'shapeOps/cheekSquint*/0/at=[0.04,-0.015,-0.038]' \
      'shapeOps/cheekSquint*/0/radius=[0.03,0.03,0.022]' \
      'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' ;;
  b2) bash $B b2 'sculpt/lateOps/2/at=[0.032,-0.015,-0.014]' \
      'sculpt/lateOps/2/radius=[0.019,0.012,0.007]' \
      'sculpt/lateOps/2/move=[0,-0.018,-0.001]' \
      'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' ;;
  kc4) bash $B kc4 'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the groove under the bag is kept","at":[0.031,-0.012,-0.028],"radius":[0.02,0.012,0.006],"move":[0,0.004,0]}' \
      'shapeOps/mouthSmile*/+={"op":"blob","why":"trial: the groove under the bag is kept","at":[0.031,-0.012,-0.028],"radius":[0.02,0.012,0.006],"move":[0,0.004,0]}' ;;
  kc3) bash $B kc3 'shapeOps/cheekSquint*/0/at=[0.04,-0.015,-0.05]' \
      'shapeOps/cheekSquint*/0/radius=[0.03,0.03,0.018]' \
      'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the groove under the bag is kept","at":[0.031,-0.012,-0.028],"radius":[0.02,0.012,0.006],"move":[0,0.004,0]}' \
      'shapeOps/mouthSmile*/0/at=[0.045,-0.015,-0.055]' \
      'shapeOps/mouthSmile*/0/radius=[0.028,0.03,0.02]' \
      'shapeOps/mouthSmile*/+={"op":"blob","why":"trial: the groove under the bag is kept","at":[0.031,-0.012,-0.028],"radius":[0.02,0.012,0.006],"move":[0,0.004,0]}' ;;
  kc1) bash $B kc1 'shapeOps/cheekSquint*/0/at=[0.04,-0.015,-0.05]' \
      'shapeOps/cheekSquint*/0/radius=[0.03,0.03,0.018]' \
      'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' ;;
  kc2) bash $B kc2 'shapeOps/cheekSquint*/0/at=[0.04,-0.015,-0.05]' \
      'shapeOps/cheekSquint*/0/radius=[0.03,0.03,0.018]' \
      'shapeOps/cheekSquint*/1/move=[0,0,-0.002]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"trial: the upper lid comes down to meet the lower","at":[0.032,-0.013,0.006],"radius":[0.02,0.012,0.006],"move":[0,0,-0.001]}' \
      'shapeOps/mouthSmile*/0/at=[0.045,-0.015,-0.055]' \
      'shapeOps/mouthSmile*/0/radius=[0.028,0.03,0.02]' ;;
  t1) bash $B t1 'teeth/perJaw=8' \
      'teeth/heightM=0.0105' \
      'teeth/boxy=0.45' \
      'shapeOps/cheekSquint*/1/radius=[0.007,0.012,0.01]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"the skin right under the lid comes 3 mm forward, a soft patch as wide as the eye (K2): the cheek'\''s rise starts at the lid","at":[0.032,-0.01,-0.014],"radius":[0.017,0.012,0.007],"move":[0,-0.003,0]}' ;;
  t2) bash $B t2 'teeth/perJaw=10' \
      'teeth/heightM=0.0095' \
      'teeth/boxy=0.35' \
      'shapeOps/cheekSquint*/1/radius=[0.007,0.012,0.01]' \
      'shapeOps/cheekSquint*/+={"op":"blob","why":"the skin right under the lid comes 3 mm forward, a soft patch as wide as the eye (K2): the cheek'\''s rise starts at the lid","at":[0.032,-0.01,-0.014],"radius":[0.017,0.012,0.007],"move":[0,-0.003,0]}' ;;
  *) echo "no candidate named $t"; exit 2 ;;
esac; done
