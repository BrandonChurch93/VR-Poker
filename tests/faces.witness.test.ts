// B8860. Observer movement only. These checks do not count a jaw-only
// file as played and make no claim for an unheard syllable or whistle.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type ManState, type World } from "../src/core/world";
import { ACT_SECONDS, faceActsAt, firstRowSince } from "../src/faces/acts";
import { faceAt } from "../src/faces/face";
import { isEyeLook, isMouthShape } from "../src/faces/names";
import type { FaceWorld } from "../src/faces/types";
import { stepWitness, witnessAt } from "../src/faces/witness";
import type { HandKind } from "../src/game/events";
import { createNight } from "../src/game/night";
import { menSystems } from "../src/scenes/sal/puppet/night";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { readTheList } from "../src/sound/testing/listread";

const start = 200, span = config.clock.tickHz * ACT_SECONDS, ease = config.clock.tickHz * config.faces.live.lineEaseSeconds;
const big = config.game.smallPotUnder / config.game.stackValue;
const table = (what: "push_pot" | "end_hand" | "name_pot" = "push_pot", win: HandKind = "pair", lose: HandKind = "high_card", potStacks = big) => {
  const w = emptyWorld(config, 2);
  w.game.pending = { what, actor: "Sal" };
  w.game.waitingSince = start - 1;
  w.game.happenings = [{ kind: what === "end_hand" ? "pot_pushed" : "pot_ended", tick: start - 1 }] as World["game"]["happenings"];
  w.game.view = { ...createNight({ seed: w.seed }).game.view(), stage: "pot", showdown: {
    endedBy: "showdown", winners: ["You"], potStacks, tie: null,
    shown: [{ seat: "You", handKind: win, name: win }, { seat: "Vince", handKind: lose, name: lose }],
  } };
  return w;
};
const examples = [
  ["F1.09", "Sal", table(), "browInnerUp", 15],
  ["F1.36", "Donnie", table("end_hand"), "browInnerUp", 36],
  ["F1.37", "Donnie", table("push_pot", "three_of_a_kind", "two_pair"), "eyeSquintLeft", 14],
  ["F1.38", "Donnie", table("push_pot", "three_of_a_kind", "pair"), "browOuterUpLeft", 24],
] as const;
const bare = <W extends FaceWorld>(world: W, man: "Sal" | "Donnie") =>
  ({ ...world, men: { ...world.men, [man]: { ...world.men[man], witness: undefined } } });

it("only another seat's shown loss; the push does not replay the announcement", () => {
  const w = table("push_pot", "flush", "pair"), view = w.game.view!, result = view.showdown!;
  const seen = (input: World, man: "Sal" | "Donnie" | "Vince" = "Donnie") => {
    const world = structuredClone(input);
    stepWitness(world, man, start, config);
    return world.men[man].witness?.id;
  };
  const change = (fields: Partial<typeof result>) =>
    ({ ...w, game: { ...w.game, view: { ...view, showdown: { ...result, ...fields } } } });
  expect(seen(w)).toBe("F1.38");
  for (const invalid of [
    { ...w, game: { ...w.game, view: null } }, { ...w, game: { ...w.game, pending: null } },
    { ...w, game: { ...w.game, happenings: [] } }, { ...w, game: { ...w.game, waitingSince: start - 2 } },
    { ...w, game: { ...w.game, view: { ...view, stage: "showdown" as const } } },
    change({ winners: [] }), change({ winners: ["You", "Vince"] }), change({ winners: ["Donnie"] }),
    change({ shown: result.shown.slice(0, 1) }), change({ shown: result.shown.slice(1) }),
    change({ endedBy: "everyone_folded" }), table("name_pot", "flush"), table("end_hand", "pair", "high_card", big - 1),
  ]) expect(seen(invalid)).toBeUndefined();
  for (const man of ["Sal", "Donnie"] as const) {
    const shown = [...result.shown, { seat: man, handKind: "two_pair" as const, name: "two pair" }];
    expect(seen(change({ shown }), man)).toBeUndefined();
    expect(seen(change({ winners: [man], shown }), man)).toBeUndefined();
  }
  expect(seen(w, "Vince")).toBeUndefined();
  expect(seen(table("end_hand"), "Sal")).toBeUndefined();
  expect(seen(table("push_pot"))).toBeUndefined();
  expect(seen(table("end_hand"))).toBe("F1.36");
  for (const loser of ["pair", "two_pair"] as const) {
    expect(seen(table("push_pot", "flush", loser))).toBe(loser === "two_pair" ? "F1.37" : "F1.38");
    expect(seen(table("end_hand", "flush", loser))).toBeUndefined();
  }
});

it("missed cue, early cut, release, seek: no late revival after a dip, gesture, puff or speech", () => {
  for (const [id, man, raw, key] of examples) {
    const blockers: Partial<ManState>[] = [
      { action: man === "Sal" ? "puff his cigar" : "sip" },
      { lineId: "A13.08", lineSince: start, lineUntil: start + 45 },
      { faceLineId: "A13.08" },
      { gesture: { id: "H1.17", cue: start - 1, since: start, until: start + 65 } },
      { startledAt: start },
    ];
    if (man === "Donnie") blockers.push({ dip: { id: "H1.06", cue: start - 2 } }, { dip: { id: "G4.16", cue: start - 2, since: start } });
    for (const blocker of blockers) for (const when of [0, 10]) {
      const w = structuredClone(raw), free = w.men[man];
      let previous = 0;
      for (let n = 0; n <= span; ++n) {
        const tick = start + n;
        const blocked = blocker.startledAt ? { startledAt: tick } :
          blocker.lineId ? { ...blocker, lineSince: tick } : blocker;
        const s = w.men[man] = { ...free, ...(n === when ? blocked : {}), witness: w.men[man].witness };
        const { witness, ...ordinary } = s;
        const original = JSON.stringify(ordinary);
        stepWitness(w, man, tick, config);
        const { witness: recorded, ...rest } = w.men[man];
        expect(JSON.stringify(rest)).toBe(original);
        if (n === 0) expect(recorded?.id).toBe(when ? id : undefined);
        if (when && n === when) expect(recorded?.cut).toBe(tick);
        const value = witnessAt(w, man, tick, config)?.values[key] ?? 0;
        if (when && n === when) expect(value).toBeGreaterThan(0);
        if (n > when) expect(value).toBeLessThanOrEqual(previous);
        if (!when || n >= when + ease) expect(recorded).toBeUndefined();
        if (n === when + 4 || n === when + ease + 2)
          expect(witnessAt(JSON.parse(JSON.stringify(w)), man, tick, config)).toEqual(witnessAt(w, man, tick, config));
        previous = value;
        w.game.happenings = [];
      }
    }
  }
});

it("a new night clears even a live marker and an old take with none plays nothing", () => {
  const w = table("push_pot", "flush");
  expect(witnessAt(w, "Donnie", start + 20, config)).toBeNull();
  stepWitness(w, "Donnie", start, config);
  expect(w.men.Donnie.witness?.id).toBe("F1.38");
  const ctx = { config, random: createRandom(w.seed), clock: clockNumbers(config) };
  for (const system of menSystems()) system.init(w, ctx);
  expect(w.men.Donnie.witness).toBeUndefined();
});

it("a live announcement, an interruption and its release: seek backwards and replay without a drawer", async () => {
  await readTheList();
  const play = () => startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true }).engine;
  const engine = play(), w = engine.world;
  const frame = (world: World) => faceAt({ world, man: "Sal", tick: world.tick, config, stepped: false });
  while (!w.game.over && !w.men.Sal.witness) engine.step(1);
  expect(w.game.happenings.some(e => e.kind === "pot_ended" && e.tick === w.tick - 1)).toBe(true);
  expect(w.men.Sal.witness).toEqual({ id: "F1.09", since: w.tick });
  const samples: { saved: World; face: ReturnType<typeof frame> }[] = [];
  const since = w.tick;
  let cut: number | undefined, speech = false;
  for (let t = 0; t <= span; t++) {
    if (t) engine.step(1);
    cut ??= w.men.Sal.witness?.cut;
    if (t === ease) expect(frame(w).shapes.browInnerUp - frame(bare(w, "Sal")).shapes.browInnerUp).toBeGreaterThan(.2);
    if (firstRowSince(w, "Sal", since - 1, w.tick) !== null) {
      speech = true;
      expect(frame(w)).toEqual(frame(bare(w, "Sal")));
    }
    if (cut && w.tick >= cut + ease) expect(w.men.Sal.witness).toBeUndefined();
    if (t === 0 || t === ease || t === span || (cut && (w.tick === cut || w.tick === cut + ease)))
      samples.push({ saved: JSON.parse(JSON.stringify(w)), face: frame(w) });
  }
  expect(cut).toBeDefined();
  expect(speech).toBe(true);
  for (const sample of [...samples].reverse()) expect(frame(sample.saved)).toEqual(sample.face);
  const repeat = play();
  for (const sample of samples) {
    const again = repeat.step(sample.saved.tick - repeat.world.tick);
    expect(again.men.Sal.witness).toEqual(sample.saved.men.Sal.witness);
    expect(frame(again)).toEqual(sample.face);
  }
}, 120_000);

for (const [id, man, raw, key, peak] of examples) {
  const w = structuredClone(raw);
  stepWitness(w, man, start, config);
  const at = (t: number, world: FaceWorld = w) => witnessAt(world, man, start + t, config);
  const read = (t: number, world: FaceWorld = w) => faceAt({ world, man, tick: start + t, config, stepped: false });
  const off = bare(w, man);
  it(id + " adds only the gesture, with no line, file act, gaze, blink timing, breath or pose change", () => {
    const snapshot = JSON.stringify(w);
    expect(at(-1)).toBeNull();
    expect(at(span)).toBeNull();
    expect(at(peak)?.id).toBe(id);
    expect(read(peak).shapes[key] - read(peak, off).shapes[key]).toBeGreaterThan(.2);
    let prior: Record<string, number> = {};
    for (let t = 0; t <= span; t++) {
      const a = read(t), b = read(t, off), now = at(t)?.values ?? {};
      expect({ ...a, shapes: {} }).toEqual({ ...b, shapes: {} });
      expect(a.act).toBeUndefined();
      if (!t || t === span) expect(a).toEqual(b);
      for (const name in a.shapes) {
        if (a.shapes[name] !== b.shapes[name]) {
          expect(isMouthShape(name, man, config) || isEyeLook(name)).toBe(false);
          expect(name in now || name.startsWith("eyeBlink"), name).toBe(true);
        }
        expect(Math.abs((now[name] ?? 0) - (prior[name] ?? 0))).toBeLessThan(.08);
      }
      prior = now;
    }
    expect(read(peak)).toEqual(read(peak, JSON.parse(snapshot)));
    expect(JSON.stringify(w)).toBe(snapshot);
  });
  it(id + " yields to the first new row or flinch and does not restart", () => {
    const cut = start + peak;
    const rows = [cut, cut + 7].map(tick => ({ tick, source: man + ".mouth", action: "play", kind: "line" } as const));
    const speaking = { ...w, sound: { events: rows } };
    const hit = { ...w, men: { ...w.men, [man]: { ...w.men[man], startledAt: cut } } };
    if (man === "Donnie") expect(faceActsAt(hit, man, cut, config).map(a => a.id)).toEqual(["F1.42"]);
    for (const input of [speaking, hit]) {
      expect(at(peak, input)).toEqual(at(peak));
      let prev = at(peak)!.values[key];
      for (let t = peak + 1; t < span; t++) {
        const value = at(t, input)?.values[key] ?? 0;
        expect(value).toBeLessThanOrEqual(prev);
        expect(prev - value).toBeLessThan(.08);
        if (t >= peak + ease) expect(read(t, input)).toEqual(read(t, bare(input, man)));
        prev = value;
      }
    }
    expect(at(peak, { ...w, sound: { events: [{ ...rows[0], tick: start - 1 }] } })).toBeNull();
  });
}

it("both builds: the named shapes move actual vertices, with identical hands and head transforms", async () => {
  for (const tier of ["rough", "film"] as const) {
    const seat = await seatThree(tier, false);
    try {
      for (const [id, man, raw, key, peak] of examples) {
        const w = structuredClone(raw);
        stepWitness(w, man, start, config);
        const body = seat.men[man] as unknown as BuiltSal | BuiltDonnie;
        body.stepped = false;
        const skin = body.head!.skins.find(s => s.mesh.name === "head")!;
        const sample = (world: FaceWorld) => {
          const face = body.drawAt(world, start + peak).face!;
          const wrists = Object.values(seat.bones[man]).map(b => b.getWorldPosition(new Vector3()));
          const head = body.head!.root.matrixWorld.toArray();
          const vertices = Array.from({ length: skin.mesh.geometry.attributes.position.count },
            (_, i) => skin.mesh.getVertexPosition(i, new Vector3()));
          return { wrists, head, vertices, face };
        };
        const plain = sample(bare(w, man)), moved = sample(w);
        expect(moved.face.shapes[key] - plain.face.shapes[key], tier + id).toBeGreaterThan(.2);
        expect(moved.wrists).toEqual(plain.wrists);
        expect(moved.head).toEqual(plain.head);
        expect(moved.vertices.some((v, i) => v.distanceTo(plain.vertices[i]) > 1e-5), tier + id).toBe(true);
      }
    } finally { seat.leave(); }
  }
}, 60_000);
