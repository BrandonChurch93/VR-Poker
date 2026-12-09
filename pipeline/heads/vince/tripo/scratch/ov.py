import sys, numpy as np, json
from PIL import Image
a,b,f=sys.argv[1:4]; out={}
for face in ('rest','laughPeakHeadBack'):
    A=np.asarray(Image.open(f'{a}/rough.{face}.seat3x.solo.png').convert('L'))>127
    B=np.asarray(Image.open(f'{b}/rough.{face}.seat3x.solo.png').convert('L'))>127
    F=np.asarray(Image.open(f'{f}/film.{face}.seat3x.solo.png').convert('L'))>127
    out[face]=dict(roughBeforeVsAfterPixelsThatDiffer=int((A^B).sum()),overlapWithFilmBefore=round(float((A&F).sum()/(A|F).sum()),5),overlapWithFilmAfter=round(float((B&F).sum()/(B|F).sum()),5),headPixelsBefore=int(A.sum()),headPixelsAfter=int(B.sum()))
print(json.dumps(out))
