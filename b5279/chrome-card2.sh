#!/bin/bash
# Outside the repo. Named by VRPOKER_BROWSER: starts REAL_BROWSER with every flag that begins with a word of
# STRIP taken out and CARD_FLAGS put in; writes what it started to CARD_LOG and a copy of the browser's own
# stderr to CARD_STDERR (when named).
REAL="${REAL_BROWSER:?}"
args=()
for a in "$@"; do
  drop=0
  for s in $STRIP; do case "$a" in "$s"*) drop=1;; esac; done
  [ $drop = 1 ] || args+=("$a")
done
echo "$(date +%s) $REAL ${args[*]} $CARD_FLAGS" >> "${CARD_LOG:-/tmp/chrome-card.log}"
if [ -n "$CARD_STDERR" ]; then exec "$REAL" "${args[@]}" $CARD_FLAGS 2> >(tee -a "$CARD_STDERR" >&2); fi
exec "$REAL" "${args[@]}" $CARD_FLAGS
