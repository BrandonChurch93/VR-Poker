#!/usr/bin/env python3
"""Reads cuff_frames.mjs's catch (ruling B5272 (1), bar (L1)): per frame of the take the cuff band's width on the screen,
px at 2720 x 1530 (median by screen area of the faces that face the eye and lie on the screen)."""
import sys, json
rows = json.load(open(sys.argv[1])); BAR = 69.0
for side in ('left', 'right'):
    got = [(r['frame'], r[side]) for r in rows if side in r and r[side]['faces'] > 0]
    none = [r['frame'] for r in rows if side not in r or r[side]['faces'] == 0]
    w = sorted(got, key=lambda g: -g[1]['med'])
    print(f'THE {side.upper()} CUFF: frames read {len(got)} of {len(rows)}; with no face of the band on the screen {len(none)}')
    if not got: continue
    over = [g for g in got if g[1]['med'] >= BAR]
    print(f"  widest: frame {w[0][0]}, {w[0][1]['med']:.1f} px (ninth tenth {w[0][1]['hi']:.1f}), {w[0][1]['px']:.0f} px of faces ({w[0][1]['faces']} of {w[0][1]['of']}), {w[0][1]['mm']:.0f} mm from the eye")
    print(f"  narrowest: frame {w[-1][0]}, {w[-1][1]['med']:.1f} px; the median over the frames {sorted(g[1]['med'] for g in got)[len(got)//2]:.1f} px")
    print(f"  frames at {BAR:.0f} px or more: {len(over)} of {len(got)}")
    runs = []; step = rows[1]['frame'] - rows[0]['frame'] if len(rows) > 1 else 1
    for f, g in over:
        if runs and f - runs[-1][1] <= step: runs[-1][1] = f; runs[-1][2] = max(runs[-1][2], g['med'])
        else: runs.append([f, f, g['med']])
    for a, b, m in runs: print(f'    frames {a} to {b}: widest {m:.1f} px')
    print('  the five widest: ' + '; '.join(f"frame {f} {g['med']:.1f} px, {g['px']:.0f} px of faces, {g['mm']:.0f} mm" for f, g in w[:5]))
    print('  every 100th frame: ' + '; '.join(f"{f} {g['med']:.1f}" for f, g in got if f % 100 == 0))
