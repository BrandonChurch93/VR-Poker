# teeth.py <pair, render in right 1200 columns>: the head's outer outline above the ears (hairline_measure's radius by angle):
# the outline's residual against its own 15 mm running mean; the teeth are its local tops at least MINH mm over the neighbouring
# bottoms; says how many, their mean spacing along the arc and the spread of the spacing (standard deviation / mean: 0 = even teeth)
import sys, json, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince')
import hairline_measure as hm
from PIL import Image
from scipy import ndimage as ndi, signal
MINH = 0.6
def read(im):
    m = hm.head_mask(im); out = m & ~ndi.binary_erosion(m)
    p = np.argwhere(out & (np.arange(hm.H)[:, None] < hm.ROW_EARS))
    a = np.degrees(np.arctan2(hm.CENTRE[0] - p[:, 0], p[:, 1] - hm.CENTRE[1])); r = np.hypot(hm.CENTRE[0] - p[:, 0], p[:, 1] - hm.CENTRE[1]) * hm.MPP
    bins = np.arange(a.min(), a.max(), 0.1); rr = np.full(len(bins), np.nan); k = np.clip(((a - a.min()) / 0.1).astype(int), 0, len(bins) - 1)
    for i in range(len(bins)):
        s = r[k == i]
        if len(s): rr[i] = s.max()
    ok = ~np.isnan(rr); rr = np.interp(bins, bins[ok], rr[ok])
    arc = np.r_[0, np.cumsum(np.radians(0.1) * (rr[1:] + rr[:-1]) / 2)]
    mean = np.array([rr[np.abs(arc - s) <= hm.WINDOW_MM / 2].mean() for s in arc]); res = rr - mean
    u = np.arange(0, arc[-1], 0.25); ru = np.interp(u, arc, res); au = np.interp(u, arc, bins)
    out = {}
    for name, lo, hi in (('his right side (picture left), temple to ear', 150, 200), ('the crown', 45, 135), ('his left side', -20, 30), ('all', -400, 400)):
        s = (au >= lo) & (au <= hi)
        if s.sum() < 20: continue
        x = ru[s]; pk, pr = signal.find_peaks(x, prominence=MINH)
        sp = np.diff(pk) * 0.25
        out[name] = {"arcMm": round(float(s.sum() * 0.25)), "teeth": int(len(pk)), "meanGapMm": round(float(np.abs(x).mean()), 2), "meanSpacingMm": round(float(sp.mean()), 1) if len(sp) else None,
                     "spacingSpread": round(float(sp.std() / sp.mean()), 2) if len(sp) > 1 else None, "meanHeightMm": round(float(pr['prominences'].mean()), 2) if len(pk) else None, "largestHeightMm": round(float(pr['prominences'].max()), 2) if len(pk) else None}
    return out
tile = np.asarray(Image.open(hm.PACK + '/A.png').convert('RGB'))[:, :1200]; ren = np.asarray(Image.open(sys.argv[1]).convert('RGB'))[:, -1200:]
print(json.dumps({"F2": read(tile), "this": read(ren), "toothIs": "a local top of the outline's residual at least %.1f mm over its neighbouring bottoms" % MINH}, indent=1))
