# The sums before the one build (the lead's B5900 (4)): the form with the slow swell left out, the other cut, twice the rings.
import sys
sys.path.insert(0, '/tmp/wp/dent')
import road_c_sum as C, forms as FM
C.FLAT = True
cls = [FM.Cloth(f) for f in C.FILES]
for mm in (2.64, 2.70, 2.76, 2.79, 2.82, 2.88, 2.94):
    dep = mm / 1000
    folds, _, far = C.folds_and_ribs(cls, dep, '/tmp/wp/dent/forms/build_sum', ribs=False)
    print('%.2f mm | fold row %s | other cut, twice the rings: %s | farthest move %.2f mm' % (mm, folds, C.fmt(C.replica(2, dep, 1)), far), flush=True)
