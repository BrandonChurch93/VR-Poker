import re,sys
R='/home/user/workspace/vr/'
def sub(path, old, new, count=1):
    s=open(R+path).read()
    if s.count(old)<1: print('MISSING in',path,':',old[:70]); sys.exit(1)
    if count==1 and s.count(old)!=1: print('NOT UNIQUE in',path,':',old[:70], s.count(old)); sys.exit(1)
    s=s.replace(old,new)
    open(R+path,'w').write(s)

# ---- the tool
T='src/scenes/sal/built/headsteps.tool.ts'
sub(T,'''  shoulders: Record<string, number[]>;
}
''','''  shoulders: Record<string, number[]>;
  /**
   * Where the near end of his cigar is drawn while it is in his hand (the lead's B3208 (2)): for each performance
   * of ./cigar.json, 3 numbers a step from its step `out` up to the step before its `back` (the man's own axes,
   * to the millimetre), drawn with the pose of that step alone and a face that moves nothing.
   */
  cigarHeld: Record<string, number[]>;
}
''')
sub(T,'''  const shoulders: Record<string, number[]> = {};
  // A serve's rig''','''  const shoulders: Record<string, number[]> = {};
  const cigarHeld: Record<string, number[]> = {};
  // A serve's rig''')
sub(T,'''      man.drawAt(world, 0, { play: { name, step }, face: still });
      root.updateMatrixWorld(true);
''','''      const shown = man.drawAt(world, 0, { play: { name, step }, face: still });
      root.updateMatrixWorld(true);
      // The cigar in his hand: its near end as this step's pose carries it.
      const cRow = man.cigar[name];
      if (
        cRow &&
        cRow.steps === clip.steps &&
        step >= cRow.out &&
        step < cRow.back
      ) {
        if (shown.cigar !== cRow.hand)
          throw new Error(
            `sal:headsteps: at ${name} step ${step} the drawer has the cigar at "${shown.cigar}", the record says his hand ${cRow.hand}`,
          );
        const p = root.worldToLocal(
          new THREE.Vector3(...cigarTipNow(man.head, cigarRoot)),
        );
        (cigarHeld[name] ??= []).push(r3(p.x), r3(p.y), r3(p.z));
      }
''')
sub(T,'''    clips,
    shoulders,
  };''','''    clips,
    shoulders,
    cigarHeld,
  };''')
sub(T,'''  const { clips, shoulders, ...rest } = h;''','''  const { clips, shoulders, cigarHeld, ...rest } = h;''')
sub(T,'''  return `${head},\\n "clips": {\\n${rows.join(",\\n")}\\n },\\n "shoulders": {\\n${arms.join(",\\n")}\\n }\\n}\\n`;''','''  const held = Object.entries(cigarHeld).map(
    ([name, row]) => `  ${JSON.stringify(name)}: ${JSON.stringify(row)}`,
  );
  return `${head},\\n "clips": {\\n${rows.join(",\\n")}\\n },\\n "shoulders": {\\n${arms.join(",\\n")}\\n },\\n "cigarHeld": {\\n${held.join(",\\n")}\\n }\\n}\\n`;''')

# ---- the plan
P='src/scenes/sal/built/plan.ts'
sub(P,'''  chain: { pose: Now; weight: number }[];
}
''','''  chain: { pose: Now; weight: number }[];
  /** Where the drawer has his cigar (man.ts `Shown.cigar`): in his mouth ("head") or in a hand. */
  cigar: "head" | "L" | "R";
  /**
   * The cigar on its way from a hand to his mouth while he eases out of the pose that held it (man.ts
   * `cigarGlide`, the chain's): the pose it was held in, and its share of the way to his mouth (0 in the hand,
   * 1 at his mouth). Null where it is not on that way.
   */
  cigarGlide: { hand: "L" | "R"; from: Now; weight: number } | null;
}
''')
sub(P,'''  const blendChain: { pose: Now; weight: number }[] = [];
  let mixTopElapsed = -1;''','''  const cigarWanted = (p: Now): "head" | "L" | "R" => {
    const steps = cigar[p.name];
    const clip = clips.get(p.name);
    if (!steps || !clip || clip.steps !== steps.steps || p.as !== "PLAYS")
      return "head";
    return p.step >= steps.out && p.step < steps.back ? steps.hand : "head";
  };
  const want = cutSipCigarReturn >= 1 ? "head" : cigarWanted(now);
  let cigarGlide: Plan["cigarGlide"] = null;
  const blendChain: { pose: Now; weight: number }[] = [];
  let mixTopElapsed = -1;''')
sub(P,'''          blendBase = prev;
          blendBaseAction = history[hi]!.action;
          curNow = prev;''','''          blendBase = prev;
          blendBaseAction = history[hi]!.action;
          if (!cigarGlide && want === "head") {
            const prevHand = cigarWanted(prev);
            if (prevHand !== "head" && cigar[prev.name])
              cigarGlide = {
                hand: prevHand,
                from: prev,
                weight: 1 - carryWeight,
              };
          }
          curNow = prev;''')
sub(P,'''  void cutSipCigarReturn;
''','')
sub(P,'''  return { rawNow, now, carryingCutSip, base: blendBase, chain: blendChain };''','''  return {
    rawNow,
    now,
    carryingCutSip,
    base: blendBase,
    chain: blendChain,
    cigar: cigarGlide ? cigarGlide.hand : want,
    cigarGlide,
  };''')

# ---- the sum
H='src/scenes/sal/built/headdrawn.ts'
sub(H,'''  mouth: Vec3;
  /** The face player's turn the sum was made with''','''  mouth: Vec3;
  /**
   * His cigar as it is drawn (the lead's B3208 (2)). `atMouth`: it is drawn in his mouth (the drawer's word,
   * man.ts `Shown.cigar`, is "head"); false from the step his hand takes it up to the step it is back, and while
   * it glides back to his mouth out of a pose that was cut with it in his hand. `p`: its near end, in the room,
   * metres: `mouth` itself while it is at his mouth; in his hand the near end as the pose of his performance's
   * step carries it (headsteps.json `cigarHeld`, a made number a step); on the glide, the straight way from there
   * to `mouth` by the glide's share. NOT in it: the lips' ride the hand keeps at the take and at the return, the
   * hand's own way while a cut pose is eased out, and the serve's lean (tests/scene.sal.cigar-drawn.test.ts
   * prints how far the drawn near end stands from `p`).
   */
  cigar: { p: Vec3; atMouth: boolean };
  /** The face player's turn the sum was made with''')
sub(H,'''const UP: Vec3 = [0, 1, 0];
''','''const UP: Vec3 = [0, 1, 0];
const CIGAR_HELD = headSteps.cigarHeld as Readonly<
  Record<string, readonly number[]>
>;
/** The near end of his cigar in his hand at a step of a performance (the man's own axes); null where none is made. */
const cigarHeldAt = (p: Now): Vec3 | null => {
  const row = CIGAR[p.name];
  const all = CIGAR_HELD[p.name];
  if (!row || !all || all.length < 3 || p.as !== "PLAYS") return null;
  const most = all.length / 3 - 1;
  const at = Math.max(
    0,
    Math.min(most, (Number.isFinite(p.step) ? p.step : row.out) - row.out),
  );
  const lo = Math.floor(at);
  const hi = Math.min(most, lo + 1);
  const u = at - lo;
  const n = (i: number): number =>
    all[lo * 3 + i]! + (all[hi * 3 + i]! - all[lo * 3 + i]!) * u;
  return [n(0), n(1), n(2)];
};
/** HeadDrawn.cigar of a plan: see there. */
const cigarDrawnOf = (
  plan: Plan,
  mouth: Vec3,
  toRoom: (v: Vec3) => Vec3,
): HeadDrawn["cigar"] => {
  if (plan.cigar === "head") return { p: mouth, atMouth: true };
  const held = cigarHeldAt(plan.cigarGlide ? plan.cigarGlide.from : plan.now);
  if (!held) return { p: mouth, atMouth: false };
  const h = toRoom(held);
  const w = plan.cigarGlide
    ? Math.max(0, Math.min(1, plan.cigarGlide.weight))
    : 0;
  return {
    p: [
      h[0] + (mouth[0] - h[0]) * w,
      h[1] + (mouth[1] - h[1]) * w,
      h[2] + (mouth[2] - h[2]) * w,
    ],
    atMouth: false,
  };
};
''')
sub(H,'''  const qn: Q = [q[0] / qLen, q[1] / qLen, q[2] / qLen, q[3] / qLen];
  return {
    p,
    q: qn,
    halfM: [HALF[0], HALF[1], HALF[2]],
    radiusM: Math.min(HALF[0], HALF[1], HALF[2]),
    mouth: mouthDrawnOf(p, qn),''','''  const qn: Q = [q[0] / qLen, q[1] / qLen, q[2] / qLen, q[3] / qLen];
  const mouth = mouthDrawnOf(p, qn);
  return {
    p,
    q: qn,
    halfM: [HALF[0], HALF[1], HALF[2]],
    radiusM: Math.min(HALF[0], HALF[1], HALF[2]),
    mouth,
    cigar: cigarDrawnOf(plan, mouth, toRoom),''')

# ---- the read
D='src/scenes/sal/puppet/drawnhead.ts'
sub(D,'''  lay("mouth", () => mine().mouth);
''','''  lay("mouth", () => mine().mouth);
  lay("cigar", () => mine().cigar);
''')
sub(D,'''      get mouth() {
        return mine().mouth;
      },
''','''      get mouth() {
        return mine().mouth;
      },
      get cigar() {
        return mine().cigar;
      },
''')

# ---- the world's type
W='src/core/world.ts'
sub(W,'''`mouth` above stays the stand-in's. Left out by a sum that gives none.
   */
  headDrawn?: { p: Vec3; q: [number, number, number, number]; halfM: Vec3; radiusM: number; mouth?: Vec3; next?:''','''`mouth` above stays the stand-in's. Left out by a sum that gives none.
   * `cigar` (the lead's B3208 (2)): where his own thing is drawn. `atMouth`: it is drawn in his mouth; false while
   * it is drawn in his own hand or on its way back from it. `p`: its near end, room space, metres (`mouth` itself
   * while it is at his mouth). A reader that hears a hand at his mouth as a hold of it reads `atMouth` and `p`
   * (tests/scene.sal.cigar-drawn.test.ts). Left out by a sum that gives none.
   */
  headDrawn?: { p: Vec3; q: [number, number, number, number]; halfM: Vec3; radiusM: number; mouth?: Vec3; cigar?: { p: Vec3; atMouth: boolean }; next?:''')
print('APPLIED')
