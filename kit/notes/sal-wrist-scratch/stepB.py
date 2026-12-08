def rep(s,a,b,n=1):
    assert s.count(a)==n, (a[:80], s.count(a))
    return s.replace(a,b)
p='src/scenes/sal/built/sip.ts'
s=open(p).read()
s=rep(s,'clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear): boolean','clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear, notDrawn?: ReadonlySet<string>): boolean',2)
s=rep(s,'import type { Clip } from "./man";\n','import type { Clip } from "./man";\nimport { SALS_PLACE } from "./moneyway";\n')
s=rep(s,'''        if (i < nStanding && t.where !== "table") continue;
''','''        if (i < nStanding && t.where !== "table") continue;
        // A stack the table does not draw where the world has it (SCRATCH, step B): read by the way given, not here.
        if (i < nStanding && notDrawn && notDrawn.has(t.id)) continue;
''')
s=rep(s,'''        } else if (t.id.startsWith("stack.Sal.")) {
''','''        } else if (t.id.startsWith("stack.Sal.") || (t.kind === "stack" && t.p[0] >= SALS_PLACE.x0 && t.p[0] <= SALS_PLACE.x1 && t.p[2] >= SALS_PLACE.z0 && t.p[2] <= SALS_PLACE.z1)) {
''')
open(p,'w').write(s)
p='src/scenes/sal/built/man.ts'
s=open(p).read()
s=rep(s,'import type { ShopServe, Thing } from "../../../core/world";','import type { ShopServe, Thing, World } from "../../../core/world";\nimport { drawnOnMove } from "../../table/onmove";')
s=rep(s,'import { moneyLiftShare, moneyOnWay, moneyShareByStep, moneyTopWithWay, type MoneyOnWay } from "./moneyway";','import { moneyLiftShare, moneyOnWay, moneyShareByStep, moneyTopWithWay, SALS_PLACE, type MoneyOnWay } from "./moneyway";')
s=rep(s,'''      const way =
        moneyWay.length === 0
          ? moneyWay
          : moneyWay
              .filter((m) => m.id === "roll.Sal.0" || m.id.startsWith("stack.Sal."))
              .map((m) => ({ ...m, share: moneyShareByStep(m, lastStep, m.end - sinceBodyStep(m.end, s.actionSince, k)) }))
              .filter((m) => m.share > 0)
              .sort((x, y) => y.share - x.share);
      if (way.length === 0 || clearBones.length === 0) {
        if (sipRig.clearRightStandingProps(safeWorld)) {
          wristGuard.apply();
          sipRig.clearRightStandingProps(safeWorld);
''','''      // SCRATCH, step B: a stack he has won (another man's id) that the table draws by his hand's steps
      // (`drawnOnMove` gives a place) is read where it will be DRAWN standing in his place, by a share that
      // goes on his body's whole steps: 1 when it is drawn landed by his next whole step, and 1/8 less for each
      // whole step more until then, 0 from 8 on. Not read where the world has it standing meanwhile.
      let notDrawn: Set<string> | undefined;
      let drawnWay: MoneyOnWay[] | undefined;
      const things = (safeWorld as { things?: { list?: readonly Thing[] } }).things?.list;
      if (things) {
        const asWorld = safeWorld as unknown as World;
        for (let i = 0; i < things.length; i++) {
          const t = things[i];
          if (!t || t.kind !== "stack" || t.id.startsWith("stack.Sal.") || t.heldBy !== null || !t.data || typeof t.data.mvSeat !== "string") continue;
          let wm: MoneyOnWay | undefined;
          for (const m of moneyWay) if (m.id === t.id && m.coming) wm = m;
          const stands = t.where === "table" && t.data.path !== true && t.p[0] >= SALS_PLACE.x0 && t.p[0] <= SALS_PLACE.x1 && t.p[2] >= SALS_PLACE.z0 && t.p[2] <= SALS_PLACE.z1;
          if (!wm && !stands) continue;
          if (!drawnOnMove(asWorld, t, safeTick)) continue; // drawn where the world has it: read as the world has it
          let share = 0;
          for (let j = 1; j <= DRAWN_STEPS; j++) {
            const d = drawnOnMove(asWorld, t, lastStep + k * j);
            if (!d || d.part === "landed") {
              share = 1 - (j - 1) / DRAWN_STEPS;
              break;
            }
          }
          (notDrawn ??= new Set()).add(t.id);
          if (share > 0) (drawnWay ??= []).push({ id: t.id, kind: t.kind, p: wm ? wm.p : [t.p[0], t.p[1], t.p[2]], q: wm ? wm.q : [t.q[0], t.q[1], t.q[2], t.q[3]], share, coming: true, t0: 0, end: 0 });
        }
      }
      const worldWay =
        moneyWay.length === 0
          ? moneyWay
          : moneyWay
              .filter((m) => (m.id === "roll.Sal.0" || m.kind === "stack") && !(notDrawn && notDrawn.has(m.id)))
              .map((m) => ({ ...m, share: moneyShareByStep(m, lastStep, m.end - sinceBodyStep(m.end, s.actionSince, k)) }))
              .filter((m) => m.share > 0);
      const way = drawnWay ? [...worldWay, ...drawnWay].sort((x, y) => y.share - x.share) : worldWay.length > 1 ? [...worldWay].sort((x, y) => y.share - x.share) : worldWay;
      if (way.length === 0 || clearBones.length === 0) {
        if (sipRig.clearRightStandingProps(safeWorld, undefined, undefined, notDrawn)) {
          wristGuard.apply();
          sipRig.clearRightStandingProps(safeWorld, undefined, undefined, notDrawn);
''')
s=rep(s,'sipRig.clearRightStandingProps(safeWorld, onWay, _clearDid)','sipRig.clearRightStandingProps(safeWorld, onWay, _clearDid, notDrawn)',2)
s=rep(s,'sipRig.clearRightStandingProps(safeWorld, undefined, _clearSeen)','sipRig.clearRightStandingProps(safeWorld, undefined, _clearSeen, notDrawn)')
s=rep(s,'const CLEAR_GUARD_STEPS','/** SCRATCH, step B: the whole steps of his body a drawn landing is read ahead over. */\nconst DRAWN_STEPS = 8;\nconst CLEAR_GUARD_STEPS')
open(p,'w').write(s)
print('ok')
