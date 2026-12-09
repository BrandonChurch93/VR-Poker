#!/bin/bash
# trial_chain_2_the_mouths_stills.sh [TIER ..] (second builder): a chain for trial_pair_in_a_private_copy_of_the_folder.sh.
# The stills the mouth's page readings are read from, of the pair that lies in the folder (inside the view: the COPY), drawn
# as the landings drew them: reread_stills.sh, the page tree /tmp/w/j2, from the seat, 1600 x 900, into /tmp/rr/s (inside
# the view): TIER.rest, .laugh, .laugh.b, .laugh.c, .laugh.13 (13.3), .widest.gl, .jaw1.gl on gl and .laugh.ss, .laugh.13.ss,
# .laugh.ss.b, .laugh.ss.c, .widest.ss, .jaw1.ss on ss. One still at a time. It reads nothing and judges nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; cd $D || exit 1; mkdir -p /tmp/rr/s
echo "chain 2 on rough $(sha256sum donnie-head.rough.glb | cut -c1-8) film $(sha256sum donnie-head.film.glb | cut -c1-8), j2 differs $(git -C /tmp/w/j2 status --short | wc -l), $(date -u +%T)" >> /tmp/rr/chain2.log.txt
for t in ${@:-film rough}; do
  SDIR=/tmp/rr/s ROOT=/tmp/w/j2 bash reread_stills.sh mouth.$t 4632 "$t.rest|$t|rest|gl" "$t.laugh|$t|laugh|gl" "$t.laugh.b|$t|laugh|gl" "$t.laugh.c|$t|laugh|gl" "$t.laugh.13|$t|laugh|gl|13.3" "$t.widest.gl|$t|widest|gl" "$t.jaw1.gl|$t|jaw1|gl" "$t.laugh.ss|$t|laugh|ss" "$t.laugh.13.ss|$t|laugh|ss|13.3" "$t.laugh.ss.b|$t|laugh|ss" "$t.laugh.ss.c|$t|laugh|ss" "$t.widest.ss|$t|widest|ss" "$t.jaw1.ss|$t|jaw1|ss" < /dev/null
done
echo "chain 2 done, stills $(ls /tmp/rr/s/*.png | wc -l), j2 differs $(git -C /tmp/w/j2 status --short | wc -l), $(date -u +%T)" >> /tmp/rr/chain2.log.txt
