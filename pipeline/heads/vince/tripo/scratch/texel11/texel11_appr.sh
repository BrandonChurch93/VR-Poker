#!/bin/bash
# texel11_appr.sh begin | end -- lp_draw5.sh's own "begin" and "end" without python, for the one draw of the trial "texel 11": the export
# /tmp/vh/tip opens no page without the approved pictures its config/showcase.json names. begin: copies of them, read from the game tree's
# checkout (/tmp/vh/game, never from the clone's references/approved), laid under /dev/shm/vh_appr_t11/references/approved, and ONE link
# /tmp/vh/tip/references/approved to them. end: the link and the copies deleted, and the count of what is left of them.
T=/tmp/vh/tip; A=/dev/shm/vh_appr_t11; G=/tmp/vh/game
case "$1" in
begin) [ -e $T/references/approved ] && { echo "STOP: $T/references/approved is there already"; exit 6; }
  mkdir -p "$A/references/approved"; n=0
  grep -o 'references/approved/[^"]*' $T/config/showcase.json | sort -u > /dev/shm/texel11/appr.list
  while IFS= read -r f; do cp "$G/$f" "$A/$f" && n=$((n + 1)); done < /dev/shm/texel11/appr.list
  ln -s "$A/references/approved" $T/references/approved
  echo "copies of approved pictures under $A (deleted at end): $(ls "$A/references/approved" | wc -l) for $(wc -l < /dev/shm/texel11/appr.list) names of the export's config ($n copied); the link $T/references/approved -> $(readlink $T/references/approved)" ;;
end) rm -f $T/references/approved; rm -rf "$A"
  echo "the link there: $([ -e $T/references/approved ] && echo YES || echo NO) | files left under $A: $(find "$A" -type f 2>/dev/null | wc -l) | copies of F2 under /dev/shm/texel11: $(find /dev/shm/texel11 -name '*F2*' 2>/dev/null | wc -l)" ;;
*) echo "begin or end"; exit 2 ;;
esac
