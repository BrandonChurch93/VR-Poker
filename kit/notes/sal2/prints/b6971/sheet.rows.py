# B6971: cuts the sheet into its rows, the same pixels (no lot here): python3 sheet.rows.py <sheet.png> <outdir>
import sys
from PIL import Image
im=Image.open(sys.argv[1]); S=3*320+2*4; GAP=56; n=(im.height+GAP)//(S+GAP)
for i in range(n): im.crop((0,i*(S+GAP),im.width,i*(S+GAP)+S)).save(f"{sys.argv[2]}/sheet.b6971.row{i+1}.png",optimize=True)
print(n,'rows',im.size)
