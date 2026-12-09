# SCRATCH hook, never committed: hands the cardOnWay statement's inputs to globalThis.__zzYaw on every draw of Sal.
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
old = '''      if (!play && !heldForSip) {
        const gone = sinceBodyStep(safeTick, s.actionSince, k);
        if (gone > 0 && cardOnWay(safeWorld, "Sal")) face ='''
new = '''      {
        const zz = (globalThis as unknown as { __zzYaw?: (r: unknown) => void }).__zzYaw;
        if (zz) zz({ tick: safeTick, faceTick, gone: sinceBodyStep(safeTick, s.actionSince, k), play: !!play, heldForSip, on: cardOnWay(safeWorld, "Sal"), world: faceWorld, seat, numbers: head.numbers, c });
      }
      if (!play && !heldForSip) {
        const gone = sinceBodyStep(safeTick, s.actionSince, k);
        if (gone > 0 && cardOnWay(safeWorld, "Sal")) face ='''
assert s.count(old) == 1
open(p, "w").write(s.replace(old, new))
