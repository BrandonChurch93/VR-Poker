"""opening.py: the mouth's opening on a flat pair, by ONE rule for farpo.py, farpo_lit.py's kind of read, fardots.py and fardots_any.py (B3787): of
'the piece shows' (a boolean picture: mask against nomask by more than 8 in a channel), every joined piece (8 ways) of at least <least> px (default
50) is opening, holes filled, grown 2 px. A head whose teeth are nodes of their own (Donnie's) has its opening cut in two by them; the older rule (the
largest joined piece alone) called the smaller part dots. A dot is a px where the piece shows outside the opening; a joined piece under <least> px is
dots, whatever its place. Returns the opening and the sizes of the pieces taken, largest first."""
import numpy as np
from scipy import ndimage as ndi
LEAST = 50
def opening(show, least=LEAST):
    l, n = ndi.label(show, np.ones((3, 3))); op = np.zeros(show.shape, bool)
    if not n: return op, []
    sz = ndi.sum(show, l, range(1, n + 1)); keep = [i + 1 for i in range(n) if sz[i] >= least]
    if not keep: return op, []
    op = np.isin(l, keep); return ndi.binary_dilation(ndi.binary_fill_holes(op), np.ones((3, 3)), iterations=2), sorted((int(sz[i - 1]) for i in keep), reverse=True)
