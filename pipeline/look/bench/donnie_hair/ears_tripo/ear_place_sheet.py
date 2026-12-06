"""Named places of an ear, cut out of the 6x stills of seat_man.sh at each view and counted (B1299 (2)(ii): no dark mark at rest and at the game's two turns).

    python3 -B ear_place_sheet.py <folder of stills> <earL|earR> --places "L-A:91.7:-7.2:-80.3,L-G:84.9:3.4:-136.3" (head mm) --tags his,film.s12,film.t2 --labels "Brandon's file|bound|trial"
        --views side:rest,toDonnie:to Donnie,toVince:to Vince --frames f.json --key sal.film --eye x,y,z (his units) [--half 40] [--zoom 5] [--dark 210] [--r 22] --out sheet.jpg [--json counts.json] [--heading "..."]

A place is laid on each still by the still's own camera (the still's seat json). Counted: the pixels within --r px of the place whose red + green + blue is under --dark.
One row a place and view; one cell a tag. A still that is missing is a grey cell with the word MISSING: no stand-in. The crop is --half px each way of the still, drawn --zoom times.
"""
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
S_, ear = sys.argv[1:3]; a = sys.argv[3:]; arg = dict(zip(a[0::2], a[1::2])); tags = arg['--tags'].split(','); labs = arg.get('--labels', '|'.join(tags)).split('|'); views = [v.split(':', 1) for v in arg['--views'].split(',')]
places = [(q[0], np.array([float(v) for v in q[1:4]])) for q in (s.split(':') for s in arg['--places'].split(','))]; half = int(arg.get('--half', 40)); Z = int(arg.get('--zoom', 5)); DARK = int(arg.get('--dark', 210)); R_ = int(arg.get('--r', 22))
F = json.load(open(arg['--frames']))[arg['--key']]; E_ = (F['s'] * np.array([float(v) for v in arg['--eye'].split(',')]) + np.array(F['t'])) * 1000.0; pivot = E_ + np.array([0, -20.0, -80.0])
try: FN = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
except Exception: FN = FB = ImageFont.load_default()
def px(tag, view, P):
    rec = json.load(open('%s/%s.%s.seat.json' % (S_, tag, ear))); st = rec['stills'][view]; K = rec['framePx'][0] // 510; b = st['border']; C = E_ + np.array(st['cameraFromTheHeadsCentreInTheHeadsOwnAxesM']) * 1000.0
    yaw = math.radians(st['headsTurnInTheRoomDeg']['yawToHisLeft']); pit = math.radians(st['headsTurnInTheRoomDeg']['pitchDown']); cy, sy, cx, sx = math.cos(yaw), math.sin(yaw), math.cos(pit), math.sin(pit)
    Rh = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); up = Rh.T @ np.array([0, 1, 0.0]); f = (pivot - C) / np.linalg.norm(pivot - C); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f)
    th = 200.0 / np.linalg.norm(np.array(st['seatM']) * 1000.0); d = P - C; z = d @ f; x = (d @ r) / z / (th * 510 / 600) * 0.5 + 0.5; y = (d @ u) / z / th * 0.5 + 0.5
    return int(round(x * 510 * K - round(b[0] * 510 * K))), int(round((1 - y) * 600 * K - round((1 - b[3]) * 600 * K))), st['file']
c = 2 * half * Z; pad = 6; top = 62; lab = 22; left = 150; W = left + len(tags) * (c + pad); rows = [(p, v) for p in places for v in views]; H = top + len(rows) * (c + lab + pad); im = Image.new('RGB', (W, H), (255, 255, 255)); dr = ImageDraw.Draw(im); counts = {}
for i, line in enumerate(arg.get('--heading', '%s: places at 6x' % ear).split('\\n')[:2]): dr.text((pad, 6 + 24 * i), line, fill=(0, 0, 0), font=FB if i == 0 else FN)
for j, t in enumerate(labs): dr.text((left + j * (c + pad), top - 20), t, fill=(0, 0, 0), font=FN)
for i, ((nm, P), (v, vl)) in enumerate(rows):
    y0 = top + i * (c + lab + pad); dr.text((pad, y0 + 4), nm, fill=(0, 0, 0), font=FB); dr.text((pad, y0 + 28), vl, fill=(0, 0, 0), font=FN)
    for j, t in enumerate(tags):
        x0 = left + j * (c + pad)
        try: X, Y, fn = px(t, v, P); A = np.asarray(Image.open(os.path.join(S_, fn)).convert('RGB')).astype(int)
        except (FileNotFoundError, KeyError): dr.rectangle([x0, y0, x0 + c, y0 + c], fill=(128, 128, 128)); dr.text((x0 + 10, y0 + 10), 'MISSING', fill=(255, 255, 255), font=FB); counts.setdefault(nm, {}).setdefault(v, {})[t] = None; continue
        win = A[max(0, Y - R_):Y + R_ + 1, max(0, X - R_):X + R_ + 1]; nd = int((win.sum(2) < DARK).sum()); counts.setdefault(nm, {}).setdefault(v, {})[t] = dict(atPx=[X, Y], darkPixels=nd)
        cut = np.full((2 * half, 2 * half, 3), 128, np.uint8); ys = slice(max(0, Y - half), min(A.shape[0], Y + half)); xs = slice(max(0, X - half), min(A.shape[1], X + half))
        if ys.stop > ys.start and xs.stop > xs.start: cut[ys.start - (Y - half):ys.stop - (Y - half), xs.start - (X - half):xs.stop - (X - half)] = A[ys, xs]
        im.paste(Image.fromarray(cut).resize((c, c), Image.NEAREST), (x0, y0)); dr.rectangle([x0 + (half - R_) * Z, y0 + (half - R_) * Z, x0 + (half + R_) * Z, y0 + (half + R_) * Z], outline=(255, 255, 0)); dr.text((x0, y0 + c + 2), 'dark px in the yellow box: %d' % nd, fill=(0, 0, 0), font=FN)
im.save(arg['--out'], quality=88); said = dict(tool='ear_place_sheet.py', ear=ear, darkUnderRgbSum=DARK, rPx=R_, placesHeadMm={n: p.tolist() for n, p in places}, counts=counts); print(json.dumps(said))
if '--json' in arg: json.dump(said, open(arg['--json'], 'w'), indent=1)
