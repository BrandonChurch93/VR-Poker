import sys, json, numpy as np
sys.path.insert(0, '/tmp/vh/ulr'); import second_form_sum as F
D = F.D; R = D['rough']; Fm = D['film']; t = lambda c: (255 - c) / 51
WF = [5838, 6027, 6028, 6029, 6042, 6043]; MID = [0, 171, 353, 2412, 5524, 5525, 5815, 5829, 6334]; WR = [1838, 1889]; BASE = 198; MIDC = 172
def form(base, midc):
    tf = np.full(len(Fm['pts']), t(base)); tf[np.isin(Fm['pts'], MID)] = t(midc); tf[np.isin(Fm['pts'], WF)] = 0; tr = np.full(len(R['pts']), t(base)); tr[np.isin(R['pts'], WR)] = 0; return tf, tr
print('THE SECOND FORM, forecast: film base (255,%d,%d) on %d points, (255,%d,%d) on the %d middle points, %d points left white; rough base on %d points, %d left white' % (BASE, BASE, len(Fm['pts']) - len(WF) - len(MID), MIDC, MIDC, len(MID), len(WF), len(R['pts']) - len(WR), len(WR)))
o = F.read(*form(BASE, MIDC)); [print('  ', F.line(n, o[n])) for n in o]
print('one step to each side (base, middle):')
for b, m in ((204, 172), (191, 172), (198, 179), (198, 166), (204, 179), (191, 166)):
    o = F.read(*form(b, m)); print('  base %d middle %d:' % (b, m)); [print('     ', F.line(n, o[n])) for n in o]
