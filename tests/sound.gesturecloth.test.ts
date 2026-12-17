// A MAN'S CLOTH IS HEARD AS HIS HAND ANSWERS A TOUCH (the lead's B8537 and B8544, Dec 16, 2026: "overdue coverage of
// visible actions with available recordings"; B8489: "existing recorded effects that can cover missing reactions
// faithfully"; B8468: a sound stays only where the drawn body shows it).
//
// WHAT WAS: MEASURED (night.later, seed 1987, each event by itself): 16 of the 45 events that have a stroke of the
// hand begin it while the man sits still (his ante came first, or the touch asks no lean); the drawn hand is away 56
// to 180 ticks and his seat sounded nothing. The other strokes begin with his lean, whose own cloth already sounds.
// WHAT IS ASKED: (1) the rule: Vince's leather and Donnie's satin, by the list's own words, and no row for Sal;
// (2) each of the 16: the stroke begins while he is idle, one play of his cloth at his seat on the first puppet step
// the men's own placing (linePoseAt, read and not copied) draws the hand off its place, and no other play of his
// cloth while the hand is away; the hand's place at its most is over 100 mm from his resting hand;
// (3) each stroke that begins with his lean: one play of his cloth within the hand's way up, the lean's own, on the
// lean's own point, and the stroke adds none (without the lean's row it would have);
// (3b) (the lead's B9330, Dec 16, 2026: the price is taken before the thing is served, so a thing comes later and
// a stroke may find his hand held by a line's gesture) a stroke that begins late in a lean, the lean's cloth more
// than the hand's way up behind it: the lean's own play on its own point as ever, and the stroke's one play on its
// first drawn step, as the rule says of a hand drawn while his body sounds nothing. Which strokes are late follows
// the night's timing and is read from the men's state, never from a list here; both cases are asserted whole.
// (4) a look of the eyes alone draws no hand and sounds nothing.
//
// WHAT THIS DOES NOT SHOW: the built body's drawing (its own gates: a reach, a sip), the picture, how it sounds.
// The bars are ticks and places. Seconds are printed as measures. MEASURED in Node; a real headset: UNKNOWN.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { World } from "../src/core/world";
import { gestureAt } from "../src/scenes/men/gesture";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { directionFor, eyesOnly } from "../src/scenes/men/physicals";
import { SOUND } from "../src/sound/book";
import { GESTURE_CLOTH, soundsOfGestures } from "../src/sound/gesture";
import { MARK_SOUNDS } from "../src/sound/system";
import { readTheList } from "../src/sound/testing/listread";
import list from "../sound/sounds.json";

const clock = clockNumbers();
const k = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
type Wearer = keyof typeof GESTURE_CLOTH;
const manOf = (gag: string): Wearer => (gag.includes("vince") ? "Vince" : "Donnie");
beforeAll(async () => { await readTheList(); }, 90_000);

/** The strokes that begin while he sits still. */
const STILL = [
  "hands.slap.donnie", "hands.pat.donnie", "hands.hair.donnie", "hands.hair.vince", "hands.jacket.vince", "hands.cards.vince",
  "hands.cards.donnie", "hands.cutter.vince", "hands.cutter.donnie", "hands.grab.toothpick.vince", "hands.grab.chain.donnie",
  "hands.grab.glass.vince", "hands.grab.glass.donnie", "hands.grab.money.vince", "hands.grab.money.donnie", "temper.donnie.2",
] as const;
/** The strokes that begin in his lean (with it, or late in it: the row reads which from the men's state). */
const LEANING = [
  "use.lighter.flame.vince", "use.lighter.flame.donnie", "use.ball.hit.vince", "use.ball.hit.donnie", "use.quarters.hit.vince",
  "use.camera.shot.vince", "use.camera.shot.donnie", "use.hairspray.spray.vince", "use.hairspray.fire.donnie",
  "use.firecrackers.single.vince", "use.firecrackers.single.donnie", "use.extinguisher.blast.donnie", "use.clippers.mullet.donnie",
  "use.clippers.mustache.donnie", "use.clippers.skin.vince", "use.clippers.skin.donnie", "use.tonic.nothing.donnie",
  "use.tonic.nothing.vince", "hands.drink.donnie", "hands.throw.vince", "hands.throw.donnie", "temper.vince.2",
] as const;
const EYES = ["use.hairspray.spray.donnie", "use.clippers.hair.vince", "hands.pat.vince"] as const;

/** One night with the one event; what the men's state and the log say of the stroke that answers it. */
const play = (gag: string) => {
  const man = manOf(gag);
  const id = directionFor(gag)!;
  const cloth = GESTURE_CLOTH[man];
  const { engine } = startNight({ preset: "night.later", seed: 1987, autoplay: false, gag });
  const w = engine.world as World;
  const s = w.men[man];
  let since = -1, first = -1, last = -1, far = 0, way = 0, whole = 0;
  let began = { action: "", since: -1, until: -1 };
  let home: readonly number[] | null = null;
  let own: string[] = [], bare: string[] = [];
  for (let t = 0; t < 1180; ++t) {
    engine.step(1);
    const now = w.tick;
    const g = s.gesture;
    if (since < 0 && g && g.event === gag && g.id === id && g.since != null) {
      since = g.since;
      began = { action: s.action, since: s.actionSince, until: s.actionUntil };
      home = s.handR ? [...s.handR] : null;
    }
    const act = g?.event === gag ? gestureAt(s, now, k) : null;
    if (!act || act.id !== id) continue;
    way = act.rise * k;
    whole = (act.rise + act.hold + act.fall) * k;
    if (now === since + k) {
      // What the rule answers on this tick of the joined night, and what it would with no row of a lean's.
      own = soundsOfGestures(w, MARK_SOUNDS, k).filter((r) => r.source === `seat:${man}`).map((r) => r.id);
      bare = soundsOfGestures(w, [], k).filter((r) => r.source === `seat:${man}`).map((r) => r.id);
    }
    const p = linePoseAt(w, man, now, k);
    if (p?.id !== id || !(p.R.share > 0)) continue;
    if (first < 0) first = now;
    last = now;
    if (home && p.R.share === 1) far = Math.max(far, Math.hypot(p.R.at[0] - home[0]!, p.R.at[1] - home[1]!, p.R.at[2] - home[2]!));
  }
  const heard = (from: number, to: number) => w.sound.events.filter((e) => e.action === "play" && e.id === cloth && e.source === `seat:${man}` && e.tick >= from && e.tick <= to).map((e) => e.tick);
  return { man, id, cloth, since, began, first, last, far, way, whole, own, bare, heard };
};

describe("a man's cloth as his hand answers a touch", () => {
  it("by the rule: Vince's leather and Donnie's satin are the list's own rows of the man moving; Sal has no row; the three lists are the men's events", () => {
    expect(GESTURE_CLOTH).toEqual({ Vince: "cloth.leather", Donnie: "cloth.satin" });
    const rows = (list as { sounds: { id: string; source: string; when: string }[] }).sounds;
    expect(rows.find((r) => r.id === "cloth.leather")).toMatchObject({ source: "Vince's jacket", when: "Vince moves" });
    expect(rows.find((r) => r.id === "cloth.satin")).toMatchObject({ source: "Donnie's jacket", when: "Donnie moves" });
    expect(SOUND.get("cloth.leather")?.pieces).toBeGreaterThan(0);
    expect(SOUND.get("cloth.satin")?.pieces).toBeGreaterThan(0);
    for (const gag of [...STILL, ...LEANING, ...EYES]) expect(directionFor(gag), gag).toBeTruthy();
    expect(new Set([...STILL, ...LEANING, ...EYES]).size).toBe(STILL.length + LEANING.length + EYES.length);
    for (const gag of EYES) expect(eyesOnly(directionFor(gag)!), gag).toBe(true);
    for (const gag of [...STILL, ...LEANING]) expect(eyesOnly(directionFor(gag)!), gag).toBe(false);
  });

  it(`the ${STILL.length} strokes that begin while he sits still: one play of his cloth on the first drawn step, none other while the hand is away`, () => {
    const lines: string[] = [];
    for (const gag of STILL) {
      const a = play(gag);
      expect(a.since, gag).toBeGreaterThan(0);
      expect(a.began.action, gag).toBe("idle");
      expect(a.first, `${gag}: the hand is drawn off its place one puppet step after the stroke began`).toBe(a.since + k);
      expect(a.own, gag).toEqual([a.cloth]);
      expect(a.heard(a.since, a.last), gag).toEqual([a.first]);
      expect(a.far, `${gag}: the hand is seen to move`).toBeGreaterThan(0.1);
      lines.push(`${gag} (${a.id}, ${a.man}): ${a.cloth} tick ${a.first}; hand away ticks ${a.first} to ${a.last} (${((a.last - a.first + 1) / clock.tickHz).toFixed(2)} s), ${Math.round(a.far * 1000)} mm`);
    }
    console.log(`MEASURED (night.later, seed 1987):\n  ${lines.join("\n  ")}`);
  }, 600000);

  it(`the ${LEANING.length} strokes that begin in his lean: the lean's own cloth on its own point; with his lean the stroke adds none within the hand's way up, late in it the stroke's one play is its own`, () => {
    const lines: string[] = [];
    const late: string[] = [];
    for (const gag of LEANING) {
      const a = play(gag);
      expect(a.since, gag).toBeGreaterThan(0);
      expect(["lean back", "lean in"], gag).toContain(a.began.action);
      expect(a.first, gag).toBe(a.since + k);
      const row = MARK_SOUNDS.find((r) => r.action === a.began.action && r.id === a.cloth && r.man === a.man)!;
      const due = a.began.since + Math.round(row.at! * (a.began.until - a.began.since));
      expect(a.bare, `${gag}: without the lean's row it would sound`).toEqual([a.cloth]);
      // The lean's own cloth, on the lean's own point, is the one play from the lean's first tick to that point.
      expect(a.heard(a.began.since, due), `${gag}: the lean's own`).toEqual([due]);
      if (due >= a.since - a.way) {
        // with his lean: that one play is the only one within the hand's way up
        expect(a.heard(a.since, a.since + a.way), gag).toEqual([due]);
        expect(a.own, `${gag}: the stroke adds none`).toEqual([]);
        lines.push(`${gag} (${a.id}, ${a.man}): stroke tick ${a.since}, ${a.began.action} tick ${a.began.since}, its ${a.cloth} tick ${due}`);
      } else {
        // late in his lean: the lean's play lies more than the way up behind, and the stroke's one play is its own
        late.push(gag);
        expect(a.since - a.began.since, `${gag}: the stroke begins within the lean`).toBeLessThan(a.began.until - a.began.since);
        expect(a.own, `${gag}: the stroke's own play`).toEqual([a.cloth]);
        expect(a.heard(a.since, a.since + a.way), gag).toEqual([a.since + k]);
        lines.push(`${gag} (${a.id}, ${a.man}): LATE, stroke tick ${a.since}, ${a.began.action} tick ${a.began.since}, its ${a.cloth} tick ${due} (${a.since - due} ticks before the stroke, way up ${a.way}), the stroke's own tick ${a.since + k}`);
      }
    }
    console.log(`MEASURED (night.later, seed 1987): ${LEANING.length - late.length} with his lean, ${late.length} late in it${late.length ? ` (${late.join(", ")})` : ""}\n  ${lines.join("\n  ")}`);
  }, 600000);

  it("a look of the eyes alone: no hand is drawn and his cloth is not played for it", () => {
    for (const gag of EYES) {
      const a = play(gag);
      expect(a.since, gag).toBeGreaterThan(0);
      expect(a.first, gag).toBe(-1);
      expect(a.own, gag).toEqual([]);
      expect(a.heard(a.since, a.since + a.whole), gag).toEqual([]);
    }
  }, 240000);
});
