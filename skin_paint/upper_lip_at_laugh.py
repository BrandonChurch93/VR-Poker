"""upper_lip_at_laugh.py <tier> <line's row y at rest>: where the set of upper_lip_points.py (the showing points in the three rows
over the lips' line at rest from seat1) shows at the laugh (the page's own read, C6.21, tick 60). shade_sum.py's raster; a read, no
draw, no file made, nothing placed. THE RECIPE, written before any of its numbers was read (clock read 2:16:07 PM MT, Dec 9):
  the set is found at rest as upper_lip_points.py finds it (px x 624..651, rows 1 to 3 over the line's row; film 103, rough 31);
  at the laugh, for each of two cameras (seat1: 0,1.25,0.898 at -0.859,1.23,0, 70 degrees; the turned head's: 0,1.25,0.898 at
  -0.827,1.26,0, 13.3 degrees; both 1280 x 720), a px holds the set when one of its 8 x 8 cells shows, nearest the eye, a triangle
  with a corner in the set (the stick, body, room and light are NOT drawn);
  printed: the triangles with a corner in the set, how many show at all, the px that hold the set, the area in px, their box;
  and, on the turned head's camera, the px that hold the set inside each of the four boxes cut by face on today's paints
  (Report 53; a box is x0 <= x < x1, y0 <= y < y1, as lip_shade_row.py cuts) and outside all four.
"""
import sys
src = open('/tmp/vh/seam/shade_sum.py').read(); pre = src[src.index('import sys, io, json'):src.index("for nm, SET in ((")]
TIER, LY = sys.argv[1], int(sys.argv[2])
BOX = {"film": {"left": [340, 402, 495, 522], "upper": [495, 402, 619, 522], "right": [619, 402, 750, 522], "under": [456, 512, 648, 632]},
       "rough": {"left": [336, 402, 493, 522], "upper": [493, 402, 619, 522], "right": [619, 402, 752, 522], "under": [455, 512, 648, 632]}}[TIER]
def run(argv):
    sys.argv = argv; ns = {}; exec(pre, ns); return ns
G = f'public/assets/men/vince-head.{TIER}.glb'
r = run(['x', G, f'/tmp/vh/pw/restb.{TIER}.json', 't', '540,200,760,440', 'cam=0,1.25,0.898,-0.859,1.23,0,70']); np = r['np']; S = r['S']; pts = set()
for dy in (-3, -2, -1):
    y = LY + dy; sl = (slice(y * S - r['y0b'], (y + 1) * S - r['y0b']), slice(624 * S - r['x0b'], 652 * S - r['x0b'])); pts |= set(r['T0'][r['tid'][sl][np.isin(r['shows'][sl], [1, 2])]].ravel().tolist())
pts = np.array(sorted(pts)); print(f"{TIER}: the set at rest {len(pts)} points")
for nm, cam, boxes in (("seat1, the laugh", "cam=0,1.25,0.898,-0.859,1.23,0,70", None), ("the turned head's camera, the laugh", "cam=0,1.25,0.898,-0.827,1.26,0,13.3", BOX)):
    q = run(['x', G, f'/tmp/vh/pw/laugh.{TIER}.json', 't', '200,250,1000,700', cam]); T0 = q['T0']; tid = q['tid']; x0b, y0b = q['x0b'], q['y0b']
    mine = np.nonzero(np.isin(T0, pts).any(1))[0]; m = (tid >= 0) & (tid < len(T0)) & np.isin(tid, mine); ys, xs = np.nonzero(m); shown = len(set(tid[m].tolist()))
    px = np.unique(np.stack([(ys + y0b) // S, (xs + x0b) // S], 1), axis=0)
    print(f"{TIER}, {nm}: triangles with a corner in the set {len(mine)}, that show at all {shown}; px that hold the set {len(px)}; area {m.sum() / S / S:.1f} px" + (f"; box x {px[:, 1].min()}..{px[:, 1].max()}, y {px[:, 0].min()}..{px[:, 0].max()}" if len(px) else ""))
    if boxes and len(px):
        inany = np.zeros(len(px), bool)
        for bn, (bx0, by0, bx1, by1) in boxes.items():
            i = (px[:, 1] >= bx0) & (px[:, 1] < bx1) & (px[:, 0] >= by0) & (px[:, 0] < by1); inany |= i; print(f"    inside the box {bn} {[bx0, by0, bx1, by1]}: {int(i.sum())} px")
        o = px[~inany]; print(f"    outside all four boxes: {len(o)} px" + (f", box x {o[:, 1].min()}..{o[:, 1].max()}, y {o[:, 0].min()}..{o[:, 0].max()}" if len(o) else ""))
