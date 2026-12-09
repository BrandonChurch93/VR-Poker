#!/usr/bin/env bash
# Builds the mouth's inside again and fits it into a man's head on both tiers.
#   pipeline/mouth/build.sh <man> <commit that holds the head pair to fit to> [folder of the pair in that commit]
# The folder is public/assets/men unless named (a head builder's own branch keeps it in public/models/<man>).
# The head pair is read out of git at the named commit (never from the working tree, which may already
# hold a fitted pair), the piece is authored by make_piece.py, and the fitted pair is written to
# public/assets/men/ with its numbers beside the recipe in pipeline/mouth/built/.
set -euo pipefail
man="$1"; from="$2"; dir="${3:-public/assets/men}"
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../.." && pwd)"
tmp="$(mktemp -d /tmp/mouth-in.XXXXXX)"
python3 "$here/make_piece.py" "$here/built" >/dev/null
# A man's recipe may name options of make_piece.py for his own piece (`pieceOptions`, a list; Sal: --tongueRound --tongueGroove, the
# tongue's rounded ring with its groove, kind P12 of the trials). His piece is then made into the temp folder and handed to the fit;
# pipeline/mouth/built/piece.*.npz stays the piece with no option, which the other men's fits read.
popts="$(python3 -c "import json,sys; print(' '.join(json.load(open(sys.argv[1])).get('pieceOptions', [])))" "$here/fit/$man.json")"
if [ -n "$popts" ]; then mkdir -p "$tmp/piece"; python3 "$here/make_piece.py" $popts "$tmp/piece" >/dev/null; fi
for tier in film rough; do
  git -C "$root" show "$from:$dir/$man-head.$tier.glb" > "$tmp/$man-head.$tier.glb"
  python3 "$here/fit_mouth.py" --man "$man" --tier "$tier" --in "$tmp/$man-head.$tier.glb" \
    --out "$root/public/assets/men/$man-head.$tier.glb" --report "$here/built/$man.$tier.json" --from "$from" \
    $([ -n "$popts" ] && echo --piece "$tmp/piece/piece.$tier.npz") >/dev/null
  echo "$man $tier: $(sha256sum "$root/public/assets/men/$man-head.$tier.glb" | cut -c1-64) $(stat -c %s "$root/public/assets/men/$man-head.$tier.glb") B"
done
rm -rf "$tmp"
