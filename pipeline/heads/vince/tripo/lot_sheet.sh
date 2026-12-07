#!/usr/bin/env bash
# A sheet by lot of the laugh for blind readers (lead's B2862 (3), B2884 (4)): two or more pairs of head files, both tiers, at the
# seat's eye through the 13.3 degree lens and through the seat's own 70 degree lens, a COPY of F2's laugh at the left.
#   bash pipeline/heads/vince/tripo/lot_sheet.sh <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <a COPY of F2's laugh, not under references/approved> <out jpg> <out record json> <out key json, outside the tree> <pair one> <pair two> [<pair three> ...]
# The drawer is the mouth's builder's and is not in this tree (its sha256 goes into the record). The lot is drawn from the
# machine's own noise; which cell holds which pair and which tier goes into the key file alone, never into the picture or
# the record. Commit the code first. Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?}"; DRAWER="$(readlink -f "${2:?}")"; F2="$(readlink -f "${3:?}")"; OUT="${4:?}"; REC="${5:?}"; KEY="${6:?}"; shift 6; [ $# -ge 2 ] || { echo "two pairs or more"; exit 2; }
PAIRS=(); for p in "$@"; do PAIRS+=("$(readlink -f "$p")"); done
case "$F2" in *references/approved*) echo "the copy of F2 lies under references/approved: copy it to /tmp first"; exit 2;; esac
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="${LOT_SHEET_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/lot_sheet}"; rm -rf "$WORK"; mkdir -p "$WORK"
cp "$DRAWER" "$GAME/pipeline/mouth/proofb29.mjs"; SHA="$(sha256sum "$DRAWER" | cut -d' ' -f1)"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for i in "${!PAIRS[@]}"; do
  PAIR="${PAIRS[$i]}"; p="p$((i + 1))"
  for deg in 13.3 70; do
    for t in film rough; do
      (cd "$GAME" && node pipeline/mouth/proofb29.mjs --man Vince --tiers $t --views cam --faces laugh --line C6.21 --ticks 60 --head "$PAIR/vince-head.$t.glb" --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,$deg --out "$WORK/$p.$deg" > "$WORK/$p.$deg.$t.log" 2>&1) &
    done
    wait
  done
done
python3 -B pipeline/heads/vince/tripo/lot_sheet.py "$WORK" "$F2" "$OUT" "$REC" "$KEY" "$NOW" "$CH" "$GAMEC" "$SHA" "${PAIRS[@]}"
