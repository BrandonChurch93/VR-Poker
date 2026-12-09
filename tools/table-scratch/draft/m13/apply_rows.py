p='/tmp/wt/tests/table.throwman.test.ts'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a, s.count(a))
    s=s.replace(a,b)
rep('''import { emptyWorld, stillInputs, type Ctx, type Thing, type Vec3, type World } from "../src/core/world";''','''import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";''')
rep('''import { halfOf, radiusOf } from "../src/scenes/table/things";''','''import { halfOf, radiusOf } from "../src/scenes/table/things";
import { qAxis, qMul } from "../src/scenes/table/kinds";
import { startNight } from "../src/capture/worldtake";''')
rep('''const thrown = (kind: string, from: Vec3, speed: number, aim: "level" | "head", HEAD: Vec3 = SEAT_HEAD, drawnHead: Vec3 | null = null) => {''','''const thrown = (kind: string, from: Vec3, speed: number, aim: "level" | "head", HEAD: Vec3 = SEAT_HEAD, drawnHead: Vec3 | null = null, drawn: { p: Vec3; q: Quat; halfM: Vec3; radiusM: number } | null = null) => {''')
rep('''  if (drawnHead) world.men.Vince.head = [drawnHead[0], drawnHead[1], drawnHead[2]];
''','''  if (drawnHead) world.men.Vince.head = [drawnHead[0], drawnHead[1], drawnHead[2]];
  if (drawn) (world.men.Vince as unknown as { headDrawn?: typeof drawn }).headDrawn = drawn;
''')
s+='''
// A MAN'S HEAD IS HIS DRAWN HEAD (the lead's B2948 and B2950 (2), Dec 7, 2026: "world.men.<man>.headDrawn =
// { p, q, halfM }, with radiusM beside them as the least half size; p the middle of the drawn skin on the
// tick, q the drawn head's turn, halfM the half sizes in the head's own axes. Not a ball ... Write the solid
// and the throw rows against the ellipsoid, red until the slices land; the leaning row stays marked till
// then. The upright row that is green by 5.8 mm gets a second reading at a temple, where a ball and the head
// differ most.").
// No men's unit is stepped in the first four rows: the slice is written by the row, with the half sizes the
// hands' builder read off Vince's drawn head (STATED, 4:10 PM MT: 0.1370, 0.1892, 0.1687 m) and a turn of
// the row's own making (which of the head's axes is ear to ear is UNKNOWN here: the rows turn the least half
// size across his facing). The last row reads the slice off a night's own world and is red till it is there.
// The bar is read against the head itself, not against the solid's own sum: the ellipsoid's skin is laid out
// in 720,000 points and the nearest of them to the thing (an upright round thing of its radius and half
// height, at the place the hit row says) is the gap; in the head, the gap is under nothing.
describe("a man's head is his drawn head (B2948, B2950 (2))", () => {
  const HALF: Vec3 = [0.137, 0.1892, 0.1687];
  type Drawn = { p: Vec3; q: Quat; halfM: Vec3; radiusM: number };
  const turned = (q: Quat, v: Vec3): Vec3 => {
    const [x, y, z, w] = q;
    const tx = 2 * (y * v[2] - z * v[1]);
    const ty = 2 * (z * v[0] - x * v[2]);
    const tz = 2 * (x * v[1] - y * v[0]);
    return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
  };
  /** The nearest the thing (its middle at `at`) is to the head's skin, m; under nothing when it is in it. Also the head's lowest and highest. */
  const gapTo = (d: Drawn, at: readonly number[], r: number, half: number) => {
    let out = Infinity;
    let deep = -Infinity;
    let low = Infinity;
    let high = -Infinity;
    for (let i = 0; i <= 600; i++) {
      const lat = -Math.PI / 2 + (Math.PI * i) / 600;
      for (let j = 0; j < 1200; j++) {
        const lon = (2 * Math.PI * j) / 1200;
        const p = turned(d.q, [d.halfM[0] * Math.cos(lat) * Math.cos(lon), d.halfM[1] * Math.sin(lat), d.halfM[2] * Math.cos(lat) * Math.sin(lon)]);
        const y = d.p[1] + p[1];
        low = Math.min(low, y);
        high = Math.max(high, y);
        const flat = Math.sqrt((d.p[0] + p[0] - at[0]) ** 2 + (d.p[2] + p[2] - at[2]) ** 2) - r;
        const up = Math.abs(y - at[1]) - half;
        if (flat <= 0 && up <= 0) deep = Math.max(deep, Math.min(-flat, -up));
        else out = Math.min(out, Math.sqrt(Math.max(flat, 0) ** 2 + Math.max(up, 0) ** 2));
      }
    }
    return { gap: deep > -Infinity ? -deep : out, low, high };
  };
  /** Thrown level at the head's middle at its own height, from `from` seen from above; what the hit row on Vince says and the gap there. */
  const atDrawn = (kind: string, d: Drawn, from: readonly [number, number], speed: number) => {
    const r = thrown(kind, [from[0], d.p[1], from[1]], speed, "level", d.p, null, d);
    if (!r.hit) return { r, gap: NaN, before: false, seat: NaN, line: `${kind}: no hit row on Vince; ${r.said}; nearest to the head's middle seen from above ${(r.nearFlat * 1000).toFixed(0)} mm` };
    const at = r.hit.h.at;
    const g = gapTo(d, at, radiusOf(r.t), halfOf(r.t));
    const flat = Math.sqrt((at[0] - d.p[0]) ** 2 + (at[2] - d.p[2]) ** 2);
    const before = (at[0] - d.p[0]) * r.u[0] + (at[2] - d.p[2]) * r.u[2] < 0;
    const seat = Math.sqrt((at[0] - SEATS.Vince.at[0]) ** 2 + (at[2] - SEATS.Vince.at[1]) ** 2);
    return { r, gap: g.gap, before, seat, line: `${kind} (radius ${radiusOf(r.t).toFixed(3)}, half height ${halfOf(r.t).toFixed(3)} m): hit on Vince ${r.hit.h.speed.toFixed(2)} m/s with its middle at (${at.map((v) => v.toFixed(3)).join(", ")}), ${(flat * 1000).toFixed(0)} mm from the head's middle seen from above ${before ? "on the thrower's side" : "PAST it"}, ${(seat * 1000).toFixed(0)} mm from his seat's axis; its gap to the head's skin ${(g.gap * 1000).toFixed(1)} mm (the head from ${g.low.toFixed(3)} to ${g.high.toFixed(3)} m high)` };
  };
  const SEAT = SEATS.Vince.at;
  // The least half size ear to ear (across his facing, the room's z), the third along his facing.
  const ACROSS: Quat = qAxis([0, 1, 0], Math.PI / 2);
  const UPRIGHT: Drawn = { p: [SEAT[0], 1.346, SEAT[1]], q: ACROSS, halfM: HALF, radiusM: HALF[0] };
  // Bowed 25 degrees toward the table about his ear-to-ear line, 0.296 m before his seat's axis at 1.283 m.
  const LEANING: Drawn = { p: [SEAT[0] + 0.296 * SEATS.Vince.facing[0], 1.283, SEAT[1] + 0.296 * SEATS.Vince.facing[1]], q: qMul(qAxis([0, 0, 1], (-25 * Math.PI) / 180), ACROSS), halfM: HALF, radiusM: HALF[0] };
  const held = (name: string, d: Drawn, from: readonly [number, number], kinds: readonly (readonly [string, number])[], said: string) => {
    const lines: string[] = [];
    const bars: (() => void)[] = [];
    for (const [kind, speed] of kinds) {
      const got = atDrawn(kind, d, from, speed);
      lines.push(got.line);
      bars.push(() => {
        expect(got.r.hit, `${kind}: a hit row on Vince`).toBeTruthy();
        expect(got.before, `${kind}: stopped before the head's middle`).toBe(true);
        expect(Math.abs(got.gap), `${kind}: its gap to the head's skin at the hit`).toBeLessThanOrEqual(0.01);
      });
    }
    console.log(`MEASURED thrown at Vince's drawn head ${name} (middle (${d.p.map((v) => v.toFixed(3)).join(", ")}), half sizes ${d.halfM.join(", ")} m), ${said}:\\n  ${lines.join("\\n  ")}`);
    for (const bar of bars) bar();
  };
  const THINGS = [["boombox", 9], ["camera", 9], ["glass", 9]] as const;

  it("upright (over his seat's axis at 1.346 m): a boombox, a camera and a glass thrown level at the head's middle at 9 m/s from over the chest are stopped with a hit row on Vince at the head's skin, within 10 mm, on the thrower's side", () => {
    held("upright", UPRIGHT, [CHEST[0], CHEST[2]], THINGS, "from over the chest");
  });

  it("upright, at a temple (thrown along his ear-to-ear line from 0.9 m to his side): the same three are stopped at the head's skin, within 10 mm: his post is 83 mm and a ball of the hands' stand-in 77 mm wider than his head there", () => {
    held("upright", UPRIGHT, [SEAT[0], SEAT[1] + 0.9], THINGS, "at a temple, from 0.9 m to his side");
  });

  it("leaning (0.296 m before his seat's axis at 1.283 m, bowed 25 degrees): an extinguisher, a boombox and a glass thrown at the head's middle from over the chest, and from 0.9 m to his side, are stopped at the head's skin, within 10 mm", () => {
    const kinds = [["extinguisher", 9], ["boombox", 9], ["glass", 9]] as const;
    held("leaning", LEANING, [CHEST[0], CHEST[2]], kinds, "from over the chest");
    held("leaning", LEANING, [LEANING.p[0], LEANING.p[2] + 0.9], kinds, "at a temple, from 0.9 m to his side");
  });

  it("the post under his head stays: an extinguisher thrown at the upright head's middle reaches under the head's underside and is stopped at his post and its own radius, within 10 mm, as before", () => {
    const got = atDrawn("extinguisher", UPRIGHT, [CHEST[0], CHEST[2]], 9);
    console.log(`MEASURED thrown at Vince's drawn head upright, a thing taller than the head: ${got.line}`);
    expect(got.r.hit, "a hit row on Vince").toBeTruthy();
    expect(Math.abs(got.seat - got.r.post), "from his post and its own radius").toBeLessThanOrEqual(0.01);
  });

  it.fails("the night's own world says each man's drawn head (world.men.<man>.headDrawn, a middle, a turn and three half sizes) after its first 200 ticks: NOT MET (B2950)", () => {
    const n = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    for (let i = 0; i < 200; i++) n.engine.step(1);
    const men = n.engine.world.men as unknown as Record<string, { headDrawn?: Drawn } | undefined>;
    const said = ["Sal", "Vince", "Donnie"].map((name) => `${name}: ${men[name]?.headDrawn ? `middle (${men[name]!.headDrawn!.p.map((v) => v.toFixed(3)).join(", ")}), half sizes ${men[name]!.headDrawn!.halfM.join(", ")}` : "none"}`);
    console.log(`MEASURED night.first seed 2 at tick 200, the men's drawn heads as the world says them: ${said.join("; ")}`);
    for (const name of ["Sal", "Vince", "Donnie"]) {
      const d = men[name]?.headDrawn;
      expect(d, `${name}: a drawn head`).toBeTruthy();
      expect(d!.p.every(Number.isFinite) && d!.q.every(Number.isFinite) && d!.halfM.every((v) => v > 0), `${name}: its numbers`).toBe(true);
    }
  });
});
'''
open(p,'w').write(s)
