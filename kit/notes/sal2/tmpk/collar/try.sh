#!/bin/bash
# try.sh <name> '<json>' : bake the trial into /tmp, draw its cells on both tiers, count the bars against aa358037's cells.
n=$1
/tmp/k/collar/bake.sh /tmp/k/collar/$n "$2" || true
rm -rf /tmp/k/collar/o_$n
node /tmp/k/collar/cells.mjs /tmp/k/collar/o_$n $n=/tmp/k/collar/$n > /tmp/k/collar/o_$n.log 2>&1; echo CELLS_EXIT=$?
for t in film rough; do python3 /tmp/k/collar/bars.py /tmp/k/collar/o_$n/$n /tmp/k/collar/o1/aa $t; done
python3 - <<PY
from PIL import Image
ims=[Image.open(f'/tmp/k/collar/o_$n/$n/{t}.cards.close{e}.png').crop((200,340,440,480)).resize((720,420),Image.NEAREST) for t in ('film','rough') for e in ('','.id')]
sheet=Image.new('RGB',(1440,840)); [sheet.paste(im,((i%2)*720,(i//2)*420)) for i,im in enumerate(ims)]; sheet.save('/tmp/k/collar/look_$n.png')
PY
