# 45.487: the first column from the left that is not black, in five rows of today's still. By picture, weak.
import numpy as np
from PIL import Image
a=np.asarray(Image.open('/tmp/b7838/top.today.png').convert('RGB')).astype(int); s=a.sum(axis=2)
for r in (100,400,765,1100,1430):
    nz=np.nonzero(s[r]>24)[0]; print('row',r,'first column over 24:',int(nz[0]) if len(nz) else None,'; sum at 440, 460, 470, 480, 500:',[int(s[r][c]) for c in (440,460,470,480,500)])
cols=[int(np.nonzero(s[r]>24)[0][0]) for r in range(1530) if (s[r]>24).any()]
print('all rows: least',min(cols),'most',max(cols),'median',int(np.median(cols)))
