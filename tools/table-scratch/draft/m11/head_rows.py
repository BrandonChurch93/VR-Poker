import sys
p=sys.argv[1]+'/tests/table.throwman.test.ts'; s=open(p).read()
old='''const thrown = (kind: string, from: Vec3, speed: number, aim: "level" | "head") => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);'''
new='''const thrown = (kind: string, from: Vec3, speed: number, aim: "level" | "head", HEAD: Vec3 = SEAT_HEAD, drawnHead: Vec3 | null = null) => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  if (drawnHead) world.men.Vince.head = [drawnHead[0], drawnHead[1], drawnHead[2]];
  system.init(world, ctx);'''
assert s.count(old)==1; s=s.replace(old,new)
old='''const HEAD: Vec3 = [SEATS.Vince.at[0], config.seat.eyeHeightM, SEATS.Vince.at[1]];'''
new='''const SEAT_HEAD: Vec3 = [SEATS.Vince.at[0], config.seat.eyeHeightM, SEATS.Vince.at[1]];
const HEAD = SEAT_HEAD;'''
assert s.count(old)==1; s=s.replace(old,new)
old='''  return { t, v0, nearFlat, mine, hit, said, rest:'''
new='''  return { t, v0, u, nearFlat, mine, hit, said, rest:'''
assert s.count(old)==1; s=s.replace(old,new)
s=s.rstrip()+'''

// A MAN'S HEAD IS A BALL (the lead's B2921 (2), Dec 7, 2026: "at head height each man's solid is a ball at
// world.men.<man>.head, rows first (a thing thrown at the ball's middle stops at its radius within 10 mm,
// with the man upright and leaning). ... The post below head height stays."; and B2925: "do not aim the
// throw rows or the solid at that slice as it is. ... write the rows now against the place the slice will
// have (a thing thrown at the drawn head's middle stops at its radius within 10 mm), left red with the mark
// NOT MET (B2925)").
// The drawn head is given to these rows as a place: no men's unit is stepped, and the slice that will say
// it (Sal's second mails its name) is not read yet. Until then the place is written to world.men.Vince.head,
// the one word the world has for it. The two places are the ends of what that slice read in night.first,
// seed 2, the first 30,000 ticks (MEASURED: 1.283 to 1.350 m high, 0.001 to 0.296 m flat from his seat's
// axis). The radius is the hands' stand-in for Vince's head ball (STATED by the hands' builder, 3:59 PM MT:
// sizesOf(VINCE).head, 0.2142 m), to be read from the hands' own export (src/hands/head-ball.ts,
// `headBallRadiusOf`) once that lies on the side branch, so the two are one ball.
describe("a man's head is a ball (B2921 (2), B2925)", () => {
  const HEAD_BALL_R = 0.2142;
  const UPRIGHT: Vec3 = [SEATS.Vince.at[0], 1.346, SEATS.Vince.at[1]];
  const LEANING: Vec3 = [SEATS.Vince.at[0] + 0.296 * SEATS.Vince.facing[0], 1.283, SEATS.Vince.at[1] + 0.296 * SEATS.Vince.facing[1]];
  /** Thrown level at the head's own height at 9 m/s, from over the chest: how far its middle is from the ball's, flat, at the hit row on Vince. */
  const atHead = (kind: string, head: Vec3) => {
    const r = thrown(kind, [CHEST[0], head[1], CHEST[2]], 9, "level", head, head);
    const reach = HEAD_BALL_R + radiusOf(r.t);
    if (!r.hit) return { r, reach, flat: NaN, before: false, line: `${kind}: no hit row on Vince; ${r.said}` };
    const d: Vec3 = [r.hit.h.at[0] - head[0], 0, r.hit.h.at[2] - head[2]];
    const flat = Math.sqrt(d[0] ** 2 + d[2] ** 2);
    const before = d[0] * r.u[0] + d[2] * r.u[2] < 0;
    return { r, reach, flat, before, line: `${kind}: hit on Vince ${r.hit.h.speed.toFixed(2)} m/s with its middle at (${r.hit.h.at.map((v) => v.toFixed(3)).join(", ")}), ${(flat * 1000).toFixed(0)} mm flat from the ball's middle ${before ? "on the thrower's side" : "PAST the ball's middle"} (the ball's radius and its own: ${(reach * 1000).toFixed(0)} mm)` };
  };

  it("upright (his head over his seat's axis at 1.346 m): an extinguisher and a boombox thrown level at the ball's middle at 9 m/s are stopped with a hit row on Vince at the ball's radius and their own, within 10 mm, on the thrower's side", () => {
    const lines: string[] = [];
    for (const kind of ["extinguisher", "boombox"]) {
      const got = atHead(kind, UPRIGHT);
      lines.push(got.line);
      expect(got.r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
      expect(got.before, `${kind}: stopped before the ball's middle`).toBe(true);
      expect(Math.abs(got.flat - got.reach), `${kind}: from the ball's radius and its own`).toBeLessThanOrEqual(0.01);
    }
    console.log(`MEASURED thrown at Vince's head upright (${UPRIGHT.map((v) => v.toFixed(3)).join(", ")}), a ball of ${HEAD_BALL_R} m:\\n  ${lines.join("\\n  ")}`);
  });

  it.fails("leaning (his head 0.296 m before his seat's axis at 1.283 m): the same two are stopped at the ball's radius and their own, within 10 mm, on the thrower's side: NOT MET (B2925)", () => {
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const kind of ["extinguisher", "boombox"]) {
      const got = atHead(kind, LEANING);
      lines.push(got.line);
      bars.push(() => {
        expect(got.r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
        expect(got.before, `${kind}: stopped before the ball's middle`).toBe(true);
        expect(Math.abs(got.flat - got.reach), `${kind}: from the ball's radius and its own`).toBeLessThanOrEqual(0.01);
      });
    }
    console.log(`MEASURED thrown at Vince's head leaning (${LEANING.map((v) => v.toFixed(3)).join(", ")}), a ball of ${HEAD_BALL_R} m; NOT MET (B2925), his solid is the post alone:\\n  ${lines.join("\\n  ")}`);
    for (const bar of bars) bar();
  });
});
'''
open(p,'w').write(s)
print("applied")
