# The mend named in Report 173 (B3926, "pull in the pot"): an asking is left out when the thing it adds is touched
# at no pose the asking before measured clear. STAGE=row lays only the switch (askCheck in posedcheck.ts);
# STAGE=mend lays the watch in sip.ts and the leaving out in man.ts (needs the switch); default: both.
import os
stage = os.environ.get('STAGE', 'both')

def patch(p, pairs):
    s = open(p).read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, a[:80], s.count(a))
        s = s.replace(a, b)
    open(p, 'w').write(s)

if stage in ('row', 'both'):
    p = 'src/scenes/sal/built/posedcheck.ts'
    s = open(p).read()
    assert 'askCheck' not in s
    s += '''
/**
 * The askings left out of a draw, checking themselves (the lead's B3926). His right arm is asked clear of the
 * standing things, then of those and each thing on a way in turn (man.ts, the clear of his right arm). An asking
 * whose added things stand in none of the poses the asking before measured clear walks the same poses and gives
 * the same six numbers, and is left out. With `on` set, each asking left out is made all the same and its six
 * numbers compared with the ones kept. Only a test sets `on` (tests/scene.sal.draw-cost); in the game it stays
 * false and nothing here is written.
 */
export const askCheck = {
  /** Set by a test alone. */
  on: false,
  /** Askings with one more thing on a way made while `on`. */
  made: 0,
  /** Askings with one more thing on a way left out while `on`. */
  leftOut: 0,
  /** Of those left out, the ones whose six numbers, made all the same, were not the six kept. */
  differ: 0,
  /** The first such asking: the thing it added and the two sixes. */
  first: "",
};
'''
    open(p, 'w').write(s)

if stage in ('mend', 'both'):
    patch('src/scenes/sal/built/sip.ts', [
        # the interface
        ('''  clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear): boolean;
''', '''  clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear, watch?: RightWatch): boolean;
'''),
        ('''    clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear): boolean {
''', '''    clearRightStandingProps(world: SipWorld, onWay?: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[], did?: RightClear, watch?: RightWatch): boolean {
'''),
        ('''const LEFT_HAND_BONES: ReadonlySet<string> = new Set([
''', '''/**
 * Things a clear of his right arm watches and does not read (the lead's B3926): `things` from `from` on are the
 * ones a later asking would add to `onWay`, in the order it would add them. The clear lowers `first` to the
 * lowest of them that could change its answer were it read: one that would bring a measure where there was none,
 * one holding a point of his arm at a pose the clear measured clear, or his roll. With `first` left as it was,
 * a clear that reads `things` up to any index under `first` walks the same poses and gives the same answer.
 */
export interface RightWatch {
  things: readonly { id: string; kind: string; p: readonly number[]; q: readonly number[] }[];
  from: number;
  first: number;
}

const LEFT_HAND_BONES: ReadonlySet<string> = new Set([
'''),
        ('''const _stackInvPool: THREE.Quaternion[] = [];
''', '''const _stackInvPool: THREE.Quaternion[] = [];
const _watchInvPool: THREE.Quaternion[] = [];
'''),
        ('''  const nearStacksScratch: Thing[] = [];
''', '''  const nearStacksScratch: Thing[] = [];
  const watchNearScratch: Thing[] = [];
  const watchAtScratch: number[] = [];
'''),
        ('''      const nStacks = nearStacksScratch.length;
      if (!roll && nStacks === 0) return false;
''', '''      const nStacks = nearStacksScratch.length;

      // The watched things near his arm by the same rule, lowest first, and the box of the read and the watched
      // together. His roll on a way would be read in place of his roll standing, so it is never only watched.
      let nWatch = 0;
      let wMinX = minX, wMaxX = maxX;
      let wMinY = minY, wMaxY = maxY;
      let wMinZ = minZ, wMaxZ = maxZ;
      if (watch) {
        watchNearScratch.length = 0;
        watchAtScratch.length = 0;
        for (let j = watch.from; j < watch.first; j++) {
          const t = watch.things[j]! as Thing;
          if (t.id === "roll.Sal.0") {
            watch.first = j;
            break;
          }
          if (!(t.id.startsWith("stack.Sal.") || (t.kind === "stack" && t.p[0] >= SALS_PLACE.x0 && t.p[0] <= SALS_PLACE.x1 && t.p[2] >= SALS_PLACE.z0 && t.p[2] <= SALS_PLACE.z1))) continue;
          const px = t.p[0], py = t.p[1], pz = t.p[2];
          if (
            aMaxX < px - stackBoundR || aMinX > px + stackBoundR ||
            aMaxY < py - stackHY || aMinY > py + stackHY ||
            aMaxZ < pz - stackBoundR || aMinZ > pz + stackBoundR
          ) continue;
          watchNearScratch.push(t);
          watchAtScratch.push(j);
          if (px - stackBoundR < wMinX) wMinX = px - stackBoundR;
          if (px + stackBoundR > wMaxX) wMaxX = px + stackBoundR;
          if (py - stackHY < wMinY) wMinY = py - stackHY;
          if (py + stackHY > wMaxY) wMaxY = py + stackHY;
          if (pz - stackBoundR < wMinZ) wMinZ = pz - stackBoundR;
          if (pz + stackBoundR > wMaxZ) wMaxZ = pz + stackBoundR;
        }
        nWatch = watchNearScratch.length;
        while (_watchInvPool.length < nWatch) _watchInvPool.push(new THREE.Quaternion());
        for (let wi = 0; wi < nWatch; wi++) {
          const s = watchNearScratch[wi]!;
          _watchInvPool[wi]!.set(s.q[0], s.q[1], s.q[2], s.q[3]).invert();
        }
      }
      const watchLow = nWatch > 0 ? watchAtScratch[0]! : 0;
      if (!roll && nStacks === 0) {
        // Nothing is measured as the things are; with a watched thing near, a measure would be made.
        if (nWatch > 0 && watchLow < watch!.first) watch!.first = watchLow;
        return false;
      }
'''),
        ('''      const measurePen = (anyIn = false): number => {
        let maxPen = 0;
        for (let pi = 0; pi < handRPacks.length; pi++) {
          const p = handRPacks[pi]!;
          computePackAABB(p, _packAabbScratch);
          if (
            _packAabbScratch[1]! < minX || _packAabbScratch[0]! > maxX ||
            _packAabbScratch[3]! < minY || _packAabbScratch[2]! > maxY ||
            _packAabbScratch[5]! < minZ || _packAabbScratch[4]! > maxZ
          ) continue;
          updatePackWorldBoneMats(p);
''', '''      // The lowest watched thing under `seen` that holds the point, by the stacks' own test; else `seen`.
      const watchedAt = (wx: number, wy: number, wz: number, seen: number): number => {
        for (let wi = 0; wi < nWatch; wi++) {
          if (watchAtScratch[wi]! >= seen) break;
          const s = watchNearScratch[wi]!;
          if (Math.abs(wy - s.p[1]) >= stackHY) continue;
          _vLocalProp.set(wx - s.p[0], wy - s.p[1], wz - s.p[2]).applyQuaternion(_watchInvPool[wi]!);
          if (stackHX - Math.abs(_vLocalProp.x) <= 0) continue;
          if (stackHY - Math.abs(_vLocalProp.y) <= 0) continue;
          if (stackHZ - Math.abs(_vLocalProp.z) <= 0) continue;
          return watchAtScratch[wi]!;
        }
        return seen;
      };
      // Whether a read thing holds the point, by the measure's own tests (asked only of a point the measure
      // leaves out as outside the read things' box, which it would reach with a watched thing read).
      const readHolds = (wx: number, wy: number, wz: number): boolean => {
        if (roll) {
          _vLocalProp.set(wx - roll.p[0], wy - roll.p[1], wz - roll.p[2]).applyQuaternion(_qRollInv);
          if (rollHY - Math.abs(_vLocalProp.y) > 0 && rollR - Math.hypot(_vLocalProp.x, _vLocalProp.z) > 0) return true;
        }
        for (let si = 0; si < nStacks; si++) {
          const s = nearStacksScratch[si]!;
          if (Math.abs(wy - s.p[1]) >= stackHY) continue;
          _vLocalProp.set(wx - s.p[0], wy - s.p[1], wz - s.p[2]).applyQuaternion(_stackInvPool[si]!);
          if (stackHX - Math.abs(_vLocalProp.x) <= 0) continue;
          if (stackHY - Math.abs(_vLocalProp.y) <= 0) continue;
          if (stackHZ - Math.abs(_vLocalProp.z) <= 0) continue;
          return true;
        }
        return false;
      };
      const measurePen = (anyIn = false): number => {
        let maxPen = 0;
        // The lowest watched thing that could change this measure were it read. It counts only for a measure
        // that finds no point in: one that finds a point in finds it with a thing more.
        let seen = nWatch > 0 ? watch!.first : 0;
        for (let pi = 0; pi < handRPacks.length; pi++) {
          const p = handRPacks[pi]!;
          computePackAABB(p, _packAabbScratch);
          let packRead = true;
          if (
            _packAabbScratch[1]! < minX || _packAabbScratch[0]! > maxX ||
            _packAabbScratch[3]! < minY || _packAabbScratch[2]! > maxY ||
            _packAabbScratch[5]! < minZ || _packAabbScratch[4]! > maxZ
          ) {
            if (
              nWatch === 0 || seen <= watchLow ||
              _packAabbScratch[1]! < wMinX || _packAabbScratch[0]! > wMaxX ||
              _packAabbScratch[3]! < wMinY || _packAabbScratch[2]! > wMaxY ||
              _packAabbScratch[5]! < wMinZ || _packAabbScratch[4]! > wMaxZ
            ) continue;
            packRead = false;
          }
          updatePackWorldBoneMats(p);
'''),
        ('''            if (wx < minX || wx > maxX || wy < minY || wy > maxY || wz < minZ || wz > maxZ) continue;
            if (roll) {
''', '''            if (!packRead || wx < minX || wx > maxX || wy < minY || wy > maxY || wz < minZ || wz > maxZ) {
              // Not read as the things are. With a watched thing read the box is wider and it may be.
              if (nWatch === 0 || seen <= watchLow) continue;
              if (wx < wMinX || wx > wMaxX || wy < wMinY || wy > wMaxY || wz < wMinZ || wz > wMaxZ) continue;
              if (readHolds(wx, wy, wz)) seen = watchLow;
              else seen = watchedAt(wx, wy, wz, seen);
              continue;
            }
            if (nWatch > 0 && seen > watchLow) seen = watchedAt(wx, wy, wz, seen);
            if (roll) {
'''),
        ('''        return maxPen;
      };

      const initPen = measurePen();
''', '''        if (nWatch > 0 && maxPen <= 0 && seen < watch!.first) watch!.first = seen;
        return maxPen;
      };

      const initPen = measurePen();
'''),
    ])
    patch('src/scenes/sal/built/man.ts', [
        ('''import { makeSipRig, RIGHT_CLEAR_CUSHION_M, SIP_LIPS_WINDOWS, sipLipsWeight, type RightClear } from "./sip";
''', '''import { makeSipRig, RIGHT_CLEAR_CUSHION_M, SIP_LIPS_WINDOWS, sipLipsWeight, type RightClear, type RightWatch } from "./sip";
'''),
        ('''import { posedCheck } from "./posedcheck";
''', '''import { askCheck, posedCheck } from "./posedcheck";
'''),
        ('''        const ask = (onWay: readonly MoneyOnWay[] | undefined, into: number[]): void => {
          into.fill(0);
          if (!sipRig.clearRightStandingProps(safeWorld, onWay, _clearDid)) return;
          into[0] = 1;
          into[1] = Math.max(0, _clearDid.pl);
          into[2] = _clearDid.lift;
          wristGuard.apply();
          if (!sipRig.clearRightStandingProps(safeWorld, onWay, _clearDid)) return;
''', '''        const ask = (onWay: readonly MoneyOnWay[] | undefined, into: number[], watch?: RightWatch): void => {
          into.fill(0);
          if (!sipRig.clearRightStandingProps(safeWorld, onWay, _clearDid, watch)) return;
          into[0] = 1;
          into[1] = Math.max(0, _clearDid.pl);
          into[2] = _clearDid.lift;
          wristGuard.apply();
          if (!sipRig.clearRightStandingProps(safeWorld, onWay, _clearDid, watch)) return;
'''),
        ('''        ask(undefined, _clearWas);
        const standingLeft = n / 2;''', '''        // An asking is left out when it would walk the poses of the asking made before it (the lead's B3926; on
        // the ticks of "pull in the pot" in seed 2's dearest 1,000, film, 4.84 of the 5.80 askings a draw with
        // one more thing gave the six numbers of the asking before, for 2.278 ms a draw). Each asking made
        // watches the things not yet read (sip.ts, `RightWatch`): `first` is the lowest of them that stands in
        // a pose it measured clear, or would bring a measure where there was none. The askings under `first`
        // find what this one found at every measure, so their six numbers are these six and they change
        // neither the mix nor `was`. This draw's own list alone; nothing is kept from one draw to the next.
        const watch: RightWatch = { things: way, from: 0, first: way.length };
        ask(undefined, _clearWas, watch);
        const standingLeft = n / 2;'''),
        ('''        for (let i = 0; i < way.length; i++) {
          came();
          ask(way.slice(0, i + 1), _clearNow);
''', '''        for (let i = 0; i < way.length; i++) {
          if (i < watch.first) {
            if (askCheck.on) {
              // The check (posedcheck.ts): the asking left out is made all the same and its six compared.
              askCheck.leftOut++;
              came();
              ask(way.slice(0, i + 1), _clearNow);
              let same = true;
              for (let k = 0; k < 6; k++) if (_clearNow[k] !== _clearWas[k]) same = false;
              if (!same) {
                if (askCheck.differ === 0) askCheck.first = `${way[i]!.id} at tick ${safeTick}: made ${_clearNow.join(" ")}, kept ${_clearWas.join(" ")}`;
                askCheck.differ++;
              }
            }
            continue;
          }
          if (askCheck.on) askCheck.made++;
          came();
          watch.from = i + 1;
          watch.first = way.length;
          ask(way.slice(0, i + 1), _clearNow, watch);
'''),
    ])
print('watch mend laid:', stage)
