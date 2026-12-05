#!/usr/bin/env python3
"""
Reusable 4-bar seat-reading script (B852) against V1 (rough tier, room.v1 at 1280x720).
Bars against V1 (/tmp/b784_V1.png, 2720x1530):
  1. Skin lightness (forehead & cheek): within 10% of V1.
  2. Eye white (sclera only) over adjacent skin: within 15% of V1's ratio.
  3. Hair brightest 1% (p99 luma): within 20% of V1.
  4. (i) At rest on room.v1, eye socket mean over cheek mean: within 25% of V1.
     (ii) At laugh peak, cheek lightness not under 75% of the same man's cheek at rest on the same tier.
Also reports Vince's clean cheek 2-pixel (~1.4mm) vertical luma fall against V1's 10.20%.

Usage:
  python3 /tmp/seat_4bars.py --seat <room_v1_1280x720.png> \
    [--v1 /tmp/b784_V1.png] \
    [--laugh-vince <lv.png>] [--laugh-sal <ls.png>] [--laugh-donnie <ld.png>]
"""
import argparse
import numpy as np
from PIL import Image

V1_CROPS = {
    'Vince':  (244, 382, 598, 688),
    'Sal':    (1224, 382, 1496, 657),
    'Donnie': (2121, 367, 2475, 673),
}
SEAT_CROPS = {
    'Vince':  (60, 60, 294, 316),
    'Sal':    (563, 165, 704, 302),
    'Donnie': (998, 60, 1230, 316),
}
LAUGH_CROPS = {
    'Vince':  (102, 115, 294, 302),
    'Sal':    (563, 151, 704, 302),
    'Donnie': (998, 129, 1190, 316),
}

V1_PATCHES = {
    'Vince': {
        'forehead': (0.55, 0.24, 0.80, 0.34),
        'cheek':    (0.47, 0.62, 0.66, 0.76),
        'eye':      [(0.52, 0.52, 0.68, 0.58), (0.80, 0.54, 0.92, 0.59)],
        'eye_skin': (0.49, 0.58, 0.68, 0.63),
        'hair':     [(0.44, 0.04, 0.82, 0.16), (0.31, 0.20, 0.41, 0.44)],
        'socket':   [(0.50, 0.45, 0.68, 0.51), (0.81, 0.46, 0.92, 0.52)],
    },
    'Sal': {
        'forehead': (0.34, 0.14, 0.64, 0.28),
        'cheek':    (0.24, 0.56, 0.42, 0.69),
        'eye':      [(0.32, 0.45, 0.47, 0.53), (0.60, 0.45, 0.75, 0.53)],
        'eye_skin': (0.28, 0.54, 0.45, 0.59),
        'hair':     [(0.13, 0.31, 0.19, 0.44), (0.81, 0.31, 0.86, 0.44)],
        'socket':   [(0.30, 0.41, 0.47, 0.46), (0.61, 0.41, 0.76, 0.46)],
    },
    'Donnie': {
        'forehead': (0.32, 0.49, 0.64, 0.57),
        'cheek':    (0.60, 0.72, 0.78, 0.84),
        'eye':      [(0.25, 0.65, 0.38, 0.72), (0.50, 0.64, 0.65, 0.72)],
        'eye_skin': (0.53, 0.72, 0.68, 0.77),
        'hair':     [(0.26, 0.16, 0.82, 0.34)],
        'socket':   [(0.24, 0.62, 0.38, 0.66), (0.49, 0.62, 0.66, 0.66)],
    },
}

SEAT_PATCHES = {
    'Vince': {
        'forehead': (0.38, 0.20, 0.66, 0.31),
        'cheek':    (0.42, 0.60, 0.64, 0.76),
        'eye':      [(0.60, 0.47, 0.75, 0.54)],
        'eye_skin': (0.50, 0.54, 0.68, 0.60),
        'hair':     [(0.06, 0.08, 0.62, 0.16), (0.04, 0.18, 0.28, 0.36)],
        'socket':   [(0.52, 0.42, 0.72, 0.47)],
    },
    'Sal': {
        'forehead': (0.35, 0.16, 0.66, 0.29),
        'cheek':    (0.24, 0.58, 0.44, 0.72),
        'eye':      [(0.32, 0.48, 0.49, 0.56), (0.60, 0.48, 0.77, 0.56)],
        'eye_skin': (0.30, 0.56, 0.47, 0.62),
        'hair':     [(0.20, 0.33, 0.23, 0.48), (0.84, 0.33, 0.88, 0.48)],
        'socket':   [(0.31, 0.43, 0.48, 0.49), (0.60, 0.43, 0.77, 0.49)],
    },
    'Donnie': {
        'forehead': (0.40, 0.40, 0.78, 0.48),
        'cheek':    (0.68, 0.66, 0.86, 0.78),
        'eye':      [(0.31, 0.57, 0.49, 0.64), (0.64, 0.54, 0.82, 0.62)],
        'eye_skin': (0.66, 0.62, 0.82, 0.67),
        'hair':     [(0.40, 0.18, 0.90, 0.31)],
        'socket':   [(0.32, 0.54, 0.48, 0.58), (0.64, 0.51, 0.82, 0.56)],
    },
}

LAUGH_PATCHES = {
    'Vince':  {'socket': [(0.45, 0.48, 0.68, 0.55)], 'cheek': (0.35, 0.68, 0.60, 0.84)},
    'Sal':    {'socket': [(0.42, 0.51, 0.58, 0.57), (0.70, 0.51, 0.84, 0.57)], 'cheek': (0.28, 0.66, 0.48, 0.80)},
    'Donnie': {'socket': [(0.16, 0.57, 0.26, 0.61), (0.37, 0.57, 0.54, 0.62)], 'cheek': (0.50, 0.72, 0.72, 0.86)},
}

def load(p): return np.asarray(Image.open(p).convert('RGB'), dtype=np.float32)
def luma(rgb): return 0.2126*rgb[...,0] + 0.7152*rgb[...,1] + 0.0722*rgb[...,2]
def box_from_crop(c, r):
    cx0, cy0, cx1, cy1 = c; cw, ch = cx1-cx0, cy1-cy0
    return (int(cx0+r[0]*cw), int(cy0+r[1]*ch), int(cx0+r[2]*cw), int(cy0+r[3]*ch))
def sample(arr, b):
    x0, y0, x1, y1 = b
    return arr[y0:y1, x0:x1].reshape(-1, 3)

def sample_sclera(arr, crop, boxes):
    pts = np.concatenate([sample(arr, box_from_crop(crop, b)) for b in boxes], axis=0)
    L = luma(pts)
    rb = pts[:,0] / np.maximum(pts[:,2], 1.0)
    sat = (pts.max(axis=1) - pts.min(axis=1)) / np.maximum(pts.max(axis=1), 1.0)
    mask = (L > 50) & (sat < 0.35) & (rb < 1.55)
    if mask.sum() >= 4:
        sel = pts[mask]
    else:
        bright = pts[L > 50]
        if len(bright) > 0:
            bsat = (bright.max(axis=1) - bright.min(axis=1)) / np.maximum(bright.max(axis=1), 1.0)
            sel = bright[bsat <= np.percentile(bsat, 25)]
        else:
            sel = pts
    return sel

def measure_man(arr, crop, spec):
    fh = sample(arr, box_from_crop(crop, spec['forehead']))
    ck = sample(arr, box_from_crop(crop, spec['cheek']))
    ew = sample_sclera(arr, crop, spec['eye'])
    sk = sample(arr, box_from_crop(crop, spec['eye_skin']))
    hr = np.concatenate([sample(arr, box_from_crop(crop, b)) for b in spec['hair']], axis=0)
    so = np.concatenate([sample(arr, box_from_crop(crop, b)) for b in spec['socket']], axis=0)
    fhL, ckL, ewL, skL, soL = float(luma(fh).mean()), float(luma(ck).mean()), float(luma(ew).mean()), float(luma(sk).mean()), float(luma(so).mean())
    hrL, hr99 = float(luma(hr).mean()), float(np.percentile(luma(hr), 99))
    return {
        'fhL': fhL, 'ckL': ckL, 'ewL': ewL, 'ew_skin': ewL / max(skL, 1e-5),
        'hrL': hrL, 'hr99': hr99, 'sock_ck': soL / max(ckL, 1e-5),
    }

def vince_cheek_2px_fall(arr, crop, rel=(0.42, 0.56, 0.64, 0.78)):
    x0, y0, x1, y1 = box_from_crop(crop, rel)
    chk = luma(arr[y0:y1, x0:x1])
    cm = chk.mean(axis=1)
    dy1 = (cm[:-1] - cm[1:]) / np.maximum(cm[:-1], 1.0) * 100.0
    dy2 = (cm[:-2] - cm[2:]) / np.maximum(cm[:-2], 1.0) * 100.0
    return float(dy1.max()), float(dy2.max()), float(cm.max()), float(cm.min())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--v1', default='/tmp/b784_V1.png')
    ap.add_argument('--seat', required=True)
    ap.add_argument('--laugh-vince')
    ap.add_argument('--laugh-sal')
    ap.add_argument('--laugh-donnie')
    args = ap.parse_args()

    v1 = load(args.v1)
    seat = load(args.seat)
    laughs = {'Vince': args.laugh_vince, 'Sal': args.laugh_sal, 'Donnie': args.laugh_donnie}

    for name in ['Vince', 'Sal', 'Donnie']:
        rv = measure_man(v1, V1_CROPS[name], V1_PATCHES[name])
        rs = measure_man(seat, SEAT_CROPS[name], SEAT_PATCHES[name])
        dfh = (rs['fhL']/rv['fhL'] - 1)*100
        dck = (rs['ckL']/rv['ckL'] - 1)*100
        dew = (rs['ew_skin']/rv['ew_skin'] - 1)*100
        dhp = (rs['hr99']/rv['hr99'] - 1)*100
        d4i = (rs['sock_ck']/rv['sock_ck'] - 1)*100
        line = (f"{name:6s} | FH {rs['fhL']:5.1f} ({dfh:+5.1f}% {'OK' if abs(dfh)<=10 else 'MISS'})"
                f" | CK {rs['ckL']:5.1f} ({dck:+5.1f}% {'OK' if abs(dck)<=10 else 'MISS'})"
                f" | EW/sk {rs['ew_skin']:.3f} vs {rv['ew_skin']:.3f} ({dew:+5.1f}% {'OK' if abs(dew)<=15 else 'MISS'})"
                f" | Hair p99 {rs['hr99']:5.1f} vs {rv['hr99']:5.1f} ({dhp:+5.1f}% {'OK' if abs(dhp)<=20 else 'MISS'})"
                f" | 4(i) rest sock/ck {rs['sock_ck']:.3f} vs {rv['sock_ck']:.3f} ({d4i:+5.1f}% {'OK' if abs(d4i)<=25 else 'MISS'})")
        if laughs[name]:
            la = load(laughs[name])
            lp = LAUGH_PATCHES[name]
            ck = sample(la, box_from_crop(LAUGH_CROPS[name], lp['cheek']))
            lck = float(luma(ck).mean())
            r4ii = lck / max(rs['ckL'], 1e-5) * 100.0
            line += f" | 4(ii) laughCK/restCK {lck:.1f}/{rs['ckL']:.1f}={r4ii:.1f}% ({'OK' if r4ii>=75 else 'MISS'})"
        print(line)

    v1_1, v1_2, _, _ = vince_cheek_2px_fall(v1, V1_CROPS['Vince'], (0.46, 0.61, 0.60, 0.75))
    b_1, b_2, b_hi, b_lo = vince_cheek_2px_fall(seat, SEAT_CROPS['Vince'])
    print(f"Vince cheek fall (mean-col): V1 1px={v1_1:.2f}% 2px={v1_2:.2f}% | Build 1px={b_1:.2f}% 2px={b_2:.2f}% ({(b_2/v1_2-1)*100:+.1f}% vs V1, L {b_hi:.1f}->{b_lo:.1f})")

if __name__ == '__main__':
    main()
