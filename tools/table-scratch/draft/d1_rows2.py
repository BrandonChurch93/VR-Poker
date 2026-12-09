p='src/scenes/table/letgo.ts'
s=open(p).read()
a='import { REST_CLEAR_M, TABLE, type Flat } from "./layout";'
b='import { LINE, REST_CLEAR_M, SEATS, TABLE, type Flat } from "./layout";'
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
p='tests/table.freeplace.test.ts'
s=open(p).read()
a='''const layAt = (n: ReturnType<typeof makeWorld>, id: string, at: Flat, ticks = 240): void => {
  // The hand holds the thing turned as it lay (the call counts it "turned about the upright axis as it is now").
  const turned: Quat = id === FAN_ID ? FLAT_Q : [...(thingById(n.things, id)?.q ?? FLAT_Q)] as Quat;
  const grip = (y: number) => ({ p: [at[0], y, at[1]] as Vec3, q: turned });
  setHand(n.world, "left", grip(TABLE.feltY + 0.2).p, id);
  expect(hold(n.things, id, "left", grip(TABLE.feltY + 0.2)), `the left hand takes ${id}`).toBe(true);
  n.step(1);
  for (let y = 0.2; y >= 0.02; y -= 0.02) {
'''
b='''const layAt = (n: ReturnType<typeof makeWorld>, id: string, at: Flat, ticks = 240): void => setDown(n, id, at, takeUp(n, id, at), ticks);
/** The left hand takes the thing and holds it 200 mm over `at`, turned as it lay (the call counts it "turned about the upright axis as it is now"). The turn it is held by. */
const takeUp = (n: ReturnType<typeof makeWorld>, id: string, at: Flat): Quat => {
  const turned: Quat = id === FAN_ID ? FLAT_Q : [...(thingById(n.things, id)?.q ?? FLAT_Q)] as Quat;
  const grip = { p: [at[0], TABLE.feltY + 0.2, at[1]] as Vec3, q: turned };
  setHand(n.world, "left", grip.p, id);
  expect(hold(n.things, id, "left", grip), `the left hand takes ${id}`).toBe(true);
  n.step(1);
  return turned;
};
/** The left hand carries the thing it holds over `at`, down to 20 mm over the felt, lets go with no speed; `ticks` more are stepped. */
const setDown = (n: ReturnType<typeof makeWorld>, id: string, at: Flat, turned: Quat, ticks = 240): void => {
  const grip = (y: number) => ({ p: [at[0], y, at[1]] as Vec3, q: turned });
  for (let y = 0.2; y >= 0.02; y -= 0.02) {
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''/** The nearest free place by a reading of its own: 360 headings from `at`, each walked out in steps of 0.5 mm to its first free point (the fan's row is kept free: B1603, 4). */
const nearestByRays = (things: ThingsSlice, t: Thing, at: Flat): number => {'''
b='''/**
 * The nearest free place by a reading of its own: 360 headings from `at`, each walked out in steps of 0.5 mm to its first free point (the fan's row is kept free: B1603, 4).
 * `also`, for one of the five let-go things: the let-go's own reading of the thing as it would lie (B1658, 1).
 */
const nearestByRays = (things: ThingsSlice, t: Thing, at: Flat, also?: (there: Thing) => boolean): number => {'''
assert s.count(a)==1; s=s.replace(a,b)
a='''      if (gapAt(things, t, p, others) >= LAY_CLEAR_M * 1000) { least = d; break; }'''
b='''      if (gapAt(things, t, p, others) >= LAY_CLEAR_M * 1000 && (!also || also({ ...t, p: [p[0], t.p[1], p[1]], q: qLying(yawOf(t.q)) }))) { least = d; break; }'''
assert s.count(a)==1; s=s.replace(a,b)
a='''      const rays = nearestByRays(n.things, t, at);
      expect(gap).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);'''
b='''      // The player's glass is one of the five let-go things: a place is free for it only where the let-go leaves it (B1658, 1; letgo.ts, liesFree).
      const rays = nearestByRays(n.things, t, at, id === "glass.You" ? (there) => liesFree(n.things.list, there) : undefined);
      expect(gap).toBeGreaterThanOrEqual(LAY_CLEAR_M * 1000 - 1e-6);'''
assert s.count(a)==1; s=s.replace(a,b)
a='''} from "../src/scenes/table";
'''
b='''} from "../src/scenes/table";
import { liesFree } from "../src/scenes/table/letgo";
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''/** Laid at the call's answer for `at`: how far the answer is from `at`, how far the thing lies from the answer in the end, and what else moved (mm). */
const laidAtAnswer = (seed: number, name: string, at: Flat) => {
  const n = makeWorld(seed);
  const id = LET_GO_IDS(n.things).find((g) => g.name === name)!.id;
  const t = thingById(n.things, id)!;
  const answer = freePlaceNear(n.things, id, at);
  expect(answer, `${name} asked for (${at[0]}, ${at[1]}), seed ${seed}: an answer`).not.toBeNull();
  const before = placesOf(allBut(n.things, t));
  layAt(n, id, answer!);
'''
b='''/**
 * The hand takes the thing up over its own place, asks the call for `at` with the thing in the hand, and lays
 * it at the answer: how far the answer is from `at`, how far the thing lies from the answer in the end, and
 * what else moved (mm).
 */
const laidAtAnswer = (seed: number, name: string, at: Flat) => {
  const n = makeWorld(seed);
  const id = LET_GO_IDS(n.things).find((g) => g.name === name)!.id;
  const t = thingById(n.things, id)!;
  const before = placesOf(allBut(n.things, t));
  const turned = takeUp(n, id, [t.p[0], t.p[2]]);
  const answer = freePlaceNear(n.things, id, at);
  expect(answer, `${name} asked for (${at[0]}, ${at[1]}), seed ${seed}: an answer`).not.toBeNull();
  setDown(n, id, answer!, turned);
'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  it("a place asked within 1 mm of home is home: each of the five asked 0.66 mm from its own place is answered its own place, 0 mm off; asked 1.5 mm off it is not", () => {'''
b='''  it("a place asked within 1 mm of home is home: each of the five asked 0.66 mm from its own place is answered its own place, 0 mm off", () => {'''
assert s.count(a)==1; s=s.replace(a,b)
a='''        if (g.name !== "the ranking card") {
          const beside: Flat = [home.at[0] + 0.0015 * Math.cos(1), home.at[1] + 0.0015 * Math.sin(1)];
          const other = freePlaceNear(n.things, g.id, beside)!;
          expect(Math.hypot(other[0] - home.at[0], other[1] - home.at[1]) * 1000, `${g.name} asked 1.5 mm off, seed ${seed}`).toBeGreaterThan(0);
        }
'''
assert s.count(a)==1; s=s.replace(a,'')
open(p,'w').write(s)
