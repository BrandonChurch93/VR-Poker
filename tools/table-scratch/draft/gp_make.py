s=open('/tmp/wg/kit/notes/pace-against-drawn.probe.ts').read()
old='''        const at = drawn ? drawn.p : th.p;
'''
new='''        const at = drawn ? drawn.p : th.p;
        if ((th.data.mvKind === "gather" || th.data.mvKind === "pot") && typeof th.data.mvSince === "number" && th.heldBy === null) {
          const key = `${seed}|${th.id}|${th.data.mvFirst}`;
          if (!GP.has(key)) {
            const on = stepsOnMove(world.things.list, th);
            GP.set(key, { seed, seat: String(th.data.mvSeat), kind: String(th.data.mvKind), first: Number(th.data.mvFirst), nth: Number(th.data.mvNth), withHand: !!on && !on.alone, touchAfter: on && !on.alone ? on.steps.touch - on.move.first : null, drawnAlone: !!on?.alone, mvAlone: th.data.mvAlone === true, his: (world.men[th.data.mvSeat as Man] as ManState).action });
          }
        }
'''
assert old in s; s=s.replace(old,new)
s=s.replace('import { forgetNoSteps, noSteps } from "../src/scenes/table/handsteps";','import { forgetNoSteps, noSteps } from "../src/scenes/table/handsteps";\nimport { stepsOnMove } from "../src/scenes/table/onmove";\nconst GP = new Map<string, { seed: number; seat: string; kind: string; first: number; nth: number; withHand: boolean; touchAfter: number | null; drawnAlone: boolean; mvAlone: boolean; his: string }>();')
old='''  console.log(`PACE nights'''
new='''  (await import("node:fs")).writeFileSync("/tmp/draft/gp.json", JSON.stringify([...GP.values()]));
  console.log(`PACE nights'''
assert old in s; s=s.replace(old,new)
open('/tmp/wg/tests/zz.gp.test.ts','w').write(s)
