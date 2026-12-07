#!/bin/bash
# chainv6.sh: B2434 (6), b29's reading drawn again on the fitted piece: three kinds, both tiers, rest and the laugh's peak, each through slot.sh (v6.sh):
#   A the light's tree's own Vince pair (the shipped inside) with the light's cut (2ed3193b5);
#   B the landed fitted pair (783359e88: rough c0635363, film 5012cb3e) without the cut;
#   C the same pair with the cut.
V=/tmp/vin85/VT3n
for t in rough film; do
  /tmp/mi/slot.sh /tmp/mi/v6.sh $t A - cut
  /tmp/mi/slot.sh /tmp/mi/v6.sh $t B $V/vince-head.$t.glb nocut
  /tmp/mi/slot.sh /tmp/mi/v6.sh $t C $V/vince-head.$t.glb cut
done
echo d > /tmp/mi/chainv6.done
