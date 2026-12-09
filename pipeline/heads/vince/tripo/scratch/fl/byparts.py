import sys, json, numpy as np
from PIL import Image
work = sys.argv[1]; K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/lip_crest_lit.json'))
for tier in ('film', 'rough'):
    L = np.asarray(Image.open('%s/lit/vince_%s_cam_laugh.png' % (work, tier)).convert('RGB')).astype(float); M = np.asarray(Image.open('%s/paint/vince_%s_cam_laugh.png' % (work, tier)).convert('RGB')).astype(int)
    lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); grey = (abs(r - g) < 44) & (abs(g - b) < 16) & (r > 150) & (r < 236) & (g < 215) & ~tint
    red = (r - g > 110) & (r - b > 110); green = (g - r > 40) & (g - b > 60); yellow = (r > 200) & (g > 180) & (b < 150); mag = (r - g > 80) & (b - g > 80)
    cyan = (g - r > 60) & (b - r > 60); orange = (r > 200) & (g > 90) & (g < 190) & (b < 110) & ~red & ~yellow
    white = (r > 236) & (g > 215) & (b > 215) & ~tint
    cls = {'mySkinBehindTheLipsLine(blue)': tint & ~cyan, 'mySkinBeforeIt(grey)': grey, 'hisLiningPart5(white)': white, 'skinSeenFromBehind(cyan)': cyan, 'lipLoop(orange)': orange, 'upperTeeth(red)': red, 'lowerTeeth(green)': green, 'part3(yellow)': yellow, 'part4(magenta)': mag}
    for name in ('theLeftCornersFold', 'theRightCornersFold', 'overTheUpperRow', 'underTheLowerRow'):
        x0, y0, x1, y1 = K[name]['boxPx']; s = (slice(y0, y1), slice(x0, x1)); lit = lum[s] > 60; tot = (y1 - y0) * (x1 - x0); out = {}; seen = np.zeros(lit.shape, bool)
        for k, m in cls.items():
            mm = m[s] & ~seen; seen |= mm; out[k] = [int(mm.sum()), int((mm & lit).sum()), round(float(np.median(lum[s][mm & lit])), 1) if (mm & lit).any() else None]
        out['other'] = [int((~seen).sum()), int((~seen & lit).sum())]
        print(tier, name, 'box px', tot, 'lit>60', int(lit.sum())); [print('   ', k, v) for k, v in out.items() if v[0]]
