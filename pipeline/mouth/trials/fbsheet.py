#!/usr/bin/env python3
"""fbsheet.py <out.jpg> <log with farcount's lines> <stills dir> <title> <face,...>: a sheet of the far sheet + blue body stills, a row a face, a cell a view, each cut to
the piece's box of farcount.py (padded 60 px), with the counts printed under the cell."""
import sys, json
from PIL import Image, ImageDraw
out, log, d, title = sys.argv[1:5]; faces = sys.argv[5].split(',')
R = {}
for l in open(log):
    if l.startswith('{'):
        o = json.loads(l); R[o['still']] = o
views = ['seat', 'front', 'left34', 'right34']; cw, ch = 400, 300
S = Image.new('RGB', (cw * 4, 30 + (ch + 34) * len(faces)), (20, 20, 20)); dr = ImageDraw.Draw(S); dr.text((6, 8), title, fill=(255, 255, 255))
for r, f in enumerate(faces):
    for c, v in enumerate(views):
        k = [s for s in R if f'_{v}_{f}fb' in s]
        if not k: continue
        o = R[k[0]]; im = Image.open(f'{d}/{k[0]}').convert('RGB'); b = o.get('piecesBox') or [340, 400, 740, 700]
        cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2; w = max(b[2] - b[0] + 120, (b[3] - b[1] + 120) * 4 // 3); h = w * 3 // 4
        cell = im.crop((cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2)).resize((cw, ch), Image.LANCZOS); y = 30 + r * (ch + 34)
        S.paste(cell, (c * cw, y)); dr.text((c * cw + 4, y + ch + 2), f"{f} {v}: far green over the piece {o['greenInsideTheHeadOverThePiecesPicture']}", fill=(255, 255, 255))
        dr.text((c * cw + 4, y + ch + 16), f"body's blue over the piece {o['bodyBlueOverThePiecesPicture']}; in its box {o['bodyBlueInThePiecesBox']}", fill=(200, 200, 255))
S.save(out, quality=88); print(S.size)
