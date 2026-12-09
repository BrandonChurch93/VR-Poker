# SCRATCH hook, never committed: sip.ts's clearStandingGlass calls globalThis.__zzGuard(...) where it returns true,
# with the stage that cleared (1: the elbow's swivel alone, the hand standing; 2: the push), the share it was
# handed, his hold's place from the glass (nearDx, nearDz), the push's direction and the elbow's pole, how deep his
# arm stood in the glass as it came, and how far the call moved his wrist.
p = "src/scenes/sal/built/sip.ts"
s = open(p).read()
Z = '(globalThis as unknown as { __zzGuard?: (r: Record<string, unknown>) => void }).__zzGuard?.'
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
put('''          upper.updateMatrixWorld(true);
          return true;
        }
        // Restore before Stage 2.''', '''          upper.updateMatrixWorld(true);
          ''' + Z + '''({ stage: 1, gripShare, justCut, lift: hi, firstIn, firstTopInY, nearDx: _pHold.x - gx, nearDz: _pHold.z - gz, moved: 0 });
          return true;
        }
        // Restore before Stage 2.''')
put('''      for (let iter = 0; iter < 12; iter++) {
        if (iter > 0) measure();
        if (maxIn <= 1e-4) break;
''', '''      let zzIters = 0;
      for (let iter = 0; iter < 12; iter++) {
        if (iter > 0) measure();
        if (maxIn <= 1e-4) break;
        zzIters++;
''')
put('''        upper.updateMatrixWorld(true);
      }
      return true;
    },
    clearGlassOnRelease''', '''        upper.updateMatrixWorld(true);
      }
      ''' + Z + '''({ stage: 2, gripShare, justCut, firstIn, firstTopInY, nearDx, nearDz, dir: [pushDirX, pushDirY, pushDirZ], pole: stage2Pole, iters: zzIters, moved: hand.getWorldPosition(_pHand).distanceTo(_pHandOrig) });
      return true;
    },
    clearGlassOnRelease''')
open(p, "w").write(s)
