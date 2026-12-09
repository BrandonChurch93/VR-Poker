#!/bin/bash
# SCRATCH make.sh: sheet s92 from the ten stills; key to /tmp/keys (never pushed); prints the sheet's px and sha256, no word of the lot.
set -e; D=/tmp/s92
/usr/local/bin/python3 -B /tmp/hd/lot_sheet_rows.py --rows $D/rows92.json --heads 2 --key /tmp/keys/s92.KEY.json --out $D/s92.png --says "s92 by B5198 (3): Donnie, film alone, fs1e (film 1b847a62) against the pair's film c2ba657f: the laugh's peak close and at 70, the hold, one spoken frame; one row twice (the pair's film head drawn twice apart); a copy of F3's laughing mouth at the left of every row" | /usr/local/bin/python3 -c "import json,sys; d=json.loads(sys.stdin.read()); print(d['out'], d['px'], d['rows'])"
sha256sum $D/s92.png | cut -c1-64; sha256sum /tmp/keys/s92.KEY.json | cut -c1-64
