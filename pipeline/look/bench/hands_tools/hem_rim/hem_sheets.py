# hem_sheets.py: by file, no draw: what the two tiers' OTHER sheets hold by the hem (the bend picture and the roughness), line by line from
# v 0.180 to 0.204 over u 0.60 to 0.95, laid as sheet_cloth.py lays the band. Sheets made in /tmp by tex.py from the standing build_hands.py.
# For read (b) of B5943: with the four parts off and the plain cloth the film's last 3 px read 0.966 where rough reads 1.001 (recorded); the
# plain cloth changed the colour picture alone, so the bend picture and the roughness stayed as built in that draw.
# Printed per line: the roughness (0 to 1); the bend picture's mean lean along v in degrees (plus = toward the hem's edge, v rising) and
# across (u); the lean's spread (the mean angle off straight up, degrees); the colour's luma over the body's (v 0.110 to 0.125).
import numpy as np
from PIL import Image
T = '/tmp/wp/thr2/tc'
def load(f): return np.asarray(Image.open(f).convert('RGB'), dtype=float)
for tier, col, nor, rou, rch, x0, top, size in (('film', 'film_hnull/denim_color.png', 'film_hnull/denim_normal.png', 'film_hnull/denim_rough.png', 0, 0, None, None),
                                                 ('rough', 'rough_hnull/rough_sheet_colour.png', 'rough_hnull/rough_sheet_normal.png', 'rough_hnull/rough_sheet_orm.png', 1, 736, 528, 512)):
    c, n, r = load(T + '/' + col), load(T + '/' + nor), load(T + '/' + rou); H, Wd = c.shape[:2]; size = size or Wd; y_top = 0 if top is None else H - top
    print('%s: colour %dx%d, bend %dx%d, roughness %dx%d (channel %d); tile %d px' % (tier, c.shape[1], c.shape[0], n.shape[1], n.shape[0], r.shape[1], r.shape[0], rch, size))
    if n.shape != c.shape or r.shape != c.shape: print('   the sheets differ in size: lines are laid by each sheet\'s own size')
    def line(im, v, sz, yt, xo):
        y = int(round(yt + (1 - v) * sz - 0.5)); return im[y, xo + round(0.60 * sz):xo + round(0.95 * sz)]
    def geo(im): 
        s = im.shape[0] if top is None else size; return s, (0 if top is None else im.shape[0] - top), (0 if top is None else x0)
    sc, sn, sr = geo(c), geo(n), geo(r); lum = lambda p: p @ [0.2126, 0.7152, 0.0722]
    body = np.mean([lum(line(c, v, *sc)).mean() for v in np.arange(0.110, 0.125, 1 / sc[0])]); rb = np.mean([line(r, v, *sr)[:, rch].mean() for v in np.arange(0.110, 0.125, 1 / sr[0])]) / 255
    print('   body (v 0.110 to 0.125): roughness %.3f' % rb)
    for v in np.arange(0.180, 0.2045, 1 / sn[0] if tier == 'rough' else 2 / sn[0]):
        nn = line(n, v, *sn) / 127.5 - 1; nn /= np.linalg.norm(nn, axis=1)[:, None]; m = nn.mean(0)
        print('   v %.4f: roughness %.3f | lean along v %+5.1f, across %+5.1f, spread %4.1f | colour %.3f' % (v, line(r, v, *sr)[:, rch].mean() / 255, np.degrees(np.arctan2(m[1], m[2])), np.degrees(np.arctan2(m[0], m[2])), np.degrees(np.arccos(np.clip(nn[:, 2], -1, 1))).mean(), lum(line(c, v, *sc)).mean() / body))
    vs = np.arange(0.1930, 0.2020, 1 / sn[0]); al, ro, sp = [], [], []
    for v in vs:
        nn = line(n, v, *sn) / 127.5 - 1; nn /= np.linalg.norm(nn, axis=1)[:, None]; m = nn.mean(0); al.append(np.degrees(np.arctan2(m[1], m[2]))); sp.append(np.degrees(np.arccos(np.clip(nn[:, 2], -1, 1))).mean()); ro.append(line(r, v, *sr)[:, rch].mean() / 255)
    vb = np.arange(0.110, 0.125, 1 / sn[0]); spb = []
    for v in vb:
        nn = line(n, v, *sn) / 127.5 - 1; nn /= np.linalg.norm(nn, axis=1)[:, None]; spb.append(np.degrees(np.arccos(np.clip(nn[:, 2], -1, 1))).mean())
    print('   SUM, v 0.1930 to 0.2020 (%d lines; the step\'s face and foot): roughness %.3f to %.3f (body %.3f); the bend\'s lean along v, mean %+.1f (least %+.1f, most %+.1f); its spread %.1f (body %.1f)' % (len(vs), min(ro), max(ro), rb, np.mean(al), min(al), max(al), np.mean(sp), np.mean(spb)))
