"""A tile of strand slopes ALONE, by tools/strand_flow_trial.py's own rule (its lines 98, 118, 138), for trials that change only the strands' widths (B2024 (3):
the ranks made uneven). No head is read or written.

  python3 -B strand_tile_alone.py --tile out.tile.json --json out.json [--tileMm 32] [--texels 256] [--wmin 2] [--wmax 4.5] [--seed 1] [--maxSlope 0.7]

Strands of widths drawn by lot between --wmin and --wmax mm (numpy RandomState(--seed)) until the tile is filled, then stretched to fill it; each a round back:
the slope falls straight from +1 to -1 across the strand. TOLD: the widths, their spread over their mean.
"""
import argparse, json
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--tile', required=True); ap.add_argument('--json', required=True); ap.add_argument('--tileMm', type=float, default=32); ap.add_argument('--texels', type=int, default=256); ap.add_argument('--wmin', type=float, default=2); ap.add_argument('--wmax', type=float, default=4.5); ap.add_argument('--seed', type=int, default=1); ap.add_argument('--maxSlope', type=float, default=0.7)
a = ap.parse_args(); rng = np.random.RandomState(a.seed); widths = []
while sum(widths) < a.tileMm - a.wmin: widths.append(float(rng.uniform(a.wmin, a.wmax)))
widths = np.array(widths) * a.tileMm / sum(widths); edges = np.concatenate([[0], np.cumsum(widths)]); x = (np.arange(a.texels) + 0.5) * a.tileMm / a.texels; si = np.clip(np.searchsorted(edges, x, side='right') - 1, 0, len(widths) - 1); slopes = 1 - 2 * (x - edges[si]) / widths[si]
json.dump({'tileM': a.tileMm / 1000, 'maxSlope': a.maxSlope, 'slopes': [round(float(s), 4) for s in slopes]}, open(a.tile, 'w'))
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strand_tile_alone.py', 'tileMm': a.tileMm, 'texels': a.texels, 'wmin': a.wmin, 'wmax': a.wmax, 'seed': a.seed, 'maxSlope': a.maxSlope, 'strands': int(len(widths)), 'strandWidthsMm': [round(float(w), 2) for w in widths], 'widthsSpreadOverMean': round(float(widths.std() / widths.mean()), 3)}
json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))
