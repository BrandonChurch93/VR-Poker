import cv2, numpy as np, sys
src, out = sys.argv[1], sys.argv[2]
G=8
rows=[]
for p in ('crown','temple','nape'):
    cells=[cv2.imread(f'{src}/{p}_{v}.png') for v in ('close','round','seat')]
    gap=np.full((cells[0].shape[0],G,3),255,np.uint8)
    rows.append(np.hstack([cells[0],gap,cells[1],gap,cells[2]]))
gap=np.full((G,rows[0].shape[1],3),255,np.uint8)
cv2.imwrite(out, np.vstack([rows[0],gap,rows[1],gap,rows[2]]), [cv2.IMWRITE_PNG_COMPRESSION, 9])
print(out, cv2.imread(out).shape)
