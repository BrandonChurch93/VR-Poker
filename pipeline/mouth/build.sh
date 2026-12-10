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
# a fit that names "tool" is fitted by that file of this folder in fit_mouth.py's place (B3056 (1): Sal's names
# fit_mouth_first.py, the first mouth's builder's tool, which takes the same arguments); a fit without it by fit_mouth.py
tool="$(python3 -c "import json,re,sys; t=json.load(open('$here/fit/$man.json')).get('tool','fit_mouth.py'); sys.exit('the fit names a tool that is not a .py file of pipeline/mouth: '+t) if not re.fullmatch(r'[A-Za-z0-9_]+\.py', t) else print(t)")"
for tier in film rough; do
  git -C "$root" show "$from:$dir/$man-head.$tier.glb" > "$tmp/$man-head.$tier.glb"
  python3 "$here/$tool" --man "$man" --tier "$tier" --in "$tmp/$man-head.$tier.glb" \
    --out "$root/public/assets/men/$man-head.$tier.glb" --report "$here/built/$man.$tier.json" --from "$from" >/dev/null
  # a fit that names "teethNodes" has its two rows of teeth laid out of the head's draw as draws of their own,
  # teeth_upper and teeth_lower (pipeline/mouth/teeth_nodes.py, B2348 (5))
  if python3 -c "import json,sys; sys.exit(0 if json.load(open('$here/fit/$man.json')).get('teethNodes') else 1)"; then
    # SCRATCH td2 (B5889): a fit that also names "teethOne" has the two rows laid as ONE draw of that name (teeth_nodes.py --one)
    one="$(python3 -c "import json; print(json.load(open('$here/fit/$man.json')).get('teethOne') or '')")"
    python3 "$here/teeth_nodes.py" "$root/public/assets/men/$man-head.$tier.glb" "$tmp/$man-head.$tier.nodes.glb" \
      --material "$(python3 -c "import json; print(json.load(open('$here/fit/$man.json'))['teethNodes'])")" --report "$here/built/$man.$tier.nodes.json" ${one:+--one "$one"} >/dev/null
    cp "$tmp/$man-head.$tier.nodes.glb" "$root/public/assets/men/$man-head.$tier.glb"
  fi
  echo "$man $tier: $(sha256sum "$root/public/assets/men/$man-head.$tier.glb" | cut -c1-64) $(stat -c %s "$root/public/assets/men/$man-head.$tier.glb") B"
done
rm -rf "$tmp"
