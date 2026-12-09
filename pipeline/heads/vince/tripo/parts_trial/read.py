import sys, json; sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); sys.argv = sys.argv[:1] + sys.argv[1:]
import flat_patch_row as F
tier = sys.argv[1]
for w in sys.argv[2:]:
    O = '/dev/shm/vh/pt/%s' % w
    try: r = F.pair(O, O + '/lit', O + '/tri', tier)
    except Exception as e: print(w, tier, 'ERR', e); continue
    print('%-9s %s across %.4f (%d px) inside %.4f (%d px) band share %.4f' % (w, tier, r['shareAcross'], r['pxThatStepAcrossATrianglesEdge'], r['shareInside'], r['pxThatStepInsideOneTriangle'], r['theBandOverTheUpperRow']['share']))
