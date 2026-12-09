"""band_px.py: the px of the band between the upper row of teeth and the upper lip on a paint (lead's B3730 (2): on the
still of the pair the outline is read against, the band's px are counted as inside the mouth for the outline's first
line, so a step that takes the band away is not read as the lip moving).

band(paint png) gives a mask of the whole picture. In every column that holds px of the upper row (whose_px.py's
classes of lip_crest_paint.py's colours), from the row's top px upward, upMostPx at the most: the px of the head's skin
behind the lips, on the mouth's loop and seen from behind, and the px the paint gives to no part (the mixed px of an
edge), up to the first px of the skin before the line or of a piece of the mouth. A column counts only where that run
holds a px of the head's own. The skin before the line is left out whatever its light: it is the lip, and the outline
follows its painted edge on both stills (far_band_row.py's own count, which also takes the lip's skin that stands dark
on the lit still, is not changed by this)."""
import os, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import whose_px as W
OWN = ("theHeadsSkinBehindTheLips", "theHeadsSkinOnTheMouthsLoop", "theHeadsSkinSeenFromBehind")


def band(paint):
    k = W.classes(np.asarray(Image.open(paint).convert("RGB")).astype(int)); up = W.NAMES.index("upperTeeth"); own = [W.NAMES.index(n) for n in OWN]; m = np.zeros(k.shape, bool)
    for x in np.nonzero((k == up).any(0))[0]:
        t0 = int(np.nonzero(k[:, x] == up)[0].min()); y = t0 - 1; top = None
        while y >= 0 and t0 - y <= W.K["upMostPx"] and (k[y, x] in own or k[y, x] < 0):
            if k[y, x] in own: top = y
            y -= 1
        if top is not None: m[top:t0, x] = True
    return m
