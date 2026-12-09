# streak.py <dir> <tier>: how ragged the dark's edge under the jaw is, laugh's peak from the seat at 3x, box x 230..560, y 640..760
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import uniform_filter
def run(d,t,face='laughPeakHeadBack',box=(230,640,560,760)):
    L=np.asarray(Image.open(f'{d}/{t}.{face}.seat3x.lit.png').convert('RGB')).astype(float)@np.array([0.2126,0.7152,0.0722])
    hp=L-uniform_filter(L,15)
    x0,y0,x1,y1=box; h=hp[y0:y1,x0:x1]
    # along the rows: level steps from one pixel to the next but one
    g=np.abs(L[y0:y1,x0+2:x1]-L[y0:y1,x0:x1-2])
    return dict(rmsAgainstThe15PxMean=round(float(np.sqrt((h**2).mean())),2),p95=round(float(np.percentile(np.abs(h),95)),2),p99=round(float(np.percentile(np.abs(h),99)),2),stepOver2PxP99=round(float(np.percentile(g,99)),1))
if __name__=='__main__': print(json.dumps({f:run(sys.argv[1],sys.argv[2],f) for f in ['rest','laughPeakHeadBack']}))
