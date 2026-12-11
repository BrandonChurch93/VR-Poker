// THE BODY'S SHARE AND THE TURN (the men's builder's second trial; the lead's B6170 (3), (4), Dec 11, 2026: "No
// change to the key without paper first"; "A second trial goes only after its bars in words are pushed". The paper:
// WORDS.B6170.md on the builder's holds branch.)
//
// The walk kept (src/scenes/men/walkkept.ts) leaves the body's share (puff, smile, brow and, in a laugh, the
// mouth's opening) out of a walk's key for a man who has no rule in the faces' table of the laugh's cap on the
// head's downward pitch. That is safe only while the faces' reader makes the head's turn, the shoulders' turn and
// the breath (all a walked step reads of a face) the same whatever those four numbers are. This file holds that:
//   1. on the worlds of a night, for Vince and for Donnie, the faces' reader is asked with the share at nothing and
//      with it at other numbers; head, shoulders and breath are the same to the last bit;
//   2. who has a rule today, and what the key writes for a man with one and for a man without;
//   3. the one road by reading from a shape to the head's turn: the cap is the same number whatever the jaw for a man
//      without a rule.
// A row here that turns red says the faces' turn now reads the share: the key must take it again (walkShareKey).
// A CORRECTNESS ROW: no pace bar leans on it (the lead's B6189 (2), Dec 11, 2026). Its first row has its own clock
// of 120 s, for that row alone (it read 15.4 s); the clock says nothing of what a drawing costs.
// Ticks are stepped; nothing waits on wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { faceAt } from "../src/faces/face";
import { LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN, MAX_DOWN_HEAD_PITCH_DEG, downHeadPitchCapDeg } from "../src/faces/live";
import type { Face } from "../src/faces/types";
import { walkReadsShare, walkShareKey } from "../src/scenes/men/walkkept";
import { lineOnDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";

const TICKS = 40000;
const EVERY = 37;
const MEN = ["Vince", "Donnie"] as const;
type Share = { puff: number; smile: number; brow: number; mouthOpen: number };
/** The share at nothing, then at other numbers. */
const SHARES: readonly Share[] = [
  { puff: 0, smile: 0, brow: 0, mouthOpen: 0 },
  { puff: 0.9, smile: 0.7, brow: -0.8, mouthOpen: 0.6 },
  { puff: 0.3, smile: 1, brow: 1, mouthOpen: 0.05 },
];
const unit = (v: readonly [number, number, number]): [number, number, number] => {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
};
/** A seat's frame from where the face points: its up is the world's up laid square to it. */
const seatOf = (eyes: [number, number, number], toward: readonly [number, number, number]) => {
  const f = unit(toward);
  const up = unit([-f[1] * f[0], 1 - f[1] * f[1], -f[1] * f[2]]);
  return { eyes, forward: f, up };
};
/** Three seats: level and straight; leaning down and turned a little; turned far. */
const SEATS = [
  seatOf([0.62, 1.17, 0.31], [0, 0, 1]),
  seatOf([0.62, 1.12, 0.36], [0.3, -0.35, 0.89]),
  seatOf([-0.58, 1.19, 0.28], [-0.8, -0.1, 0.59]),
];
/** A value with every number written exactly (a minus zero and a number that is not finite each by their own mark). */
const bits = (v: unknown): string =>
  JSON.stringify(v, (_k, x: unknown) => (typeof x === "number" ? (Object.is(x, -0) ? "-0" : Number.isFinite(x) ? x : String(x)) : x));
/** What a walked step reads of a face. */
const walked = (f: Face): string => bits({ head: f.head, shoulders: f.shoulders, breath: f.breath });
/** The body handed to the faces' reader, as the men's files hand it (src/scenes/vince/built/man.ts, src/scenes/donnie/built/man.ts, src/scenes/men/headsum.ts). */
const bodyOf = (share: Share, s: ManState) => ({
  puff: share.puff,
  smile: share.smile,
  brow: share.brow,
  ...(s.action === "laugh" ? { laugh: { since: s.actionSince, until: s.actionUntil, open: share.mouthOpen } } : {}),
});

interface Read { asked: number; differ: number; first: string; reached: number; laughs: number; shook: number }
let made: Promise<Read> | null = null;
const readOf = (): Promise<Read> => {
  made ??= (async (): Promise<Read> => {
    await readTheList();
    const held = new Map<string, unknown>();
    const line = (id: string | null | undefined) => {
      if (!id) return null;
      if (!held.has(id)) held.set(id, lineOnDisk(id));
      return (held.get(id) ?? null) as never;
    };
    const night = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true });
    const out: Read = { asked: 0, differ: 0, first: "", reached: 0, laughs: 0, shook: 0 };
    for (let i = 0; i < TICKS; i++) {
      if ((night.engine.world as World).game.over) break;
      night.engine.step(1);
      if (i % EVERY !== 0) continue;
      const world = night.engine.world as World;
      const tick = world.tick;
      for (const man of MEN) {
        const s = world.men[man] as ManState;
        // In a laugh of the night where there is one, and in a laugh laid on his slice: begun 0 to 96 ticks before.
        const since = tick - (tick % 97);
        const laughing = Object.create(world, { men: { value: { ...world.men, [man]: { ...s, action: "laugh", actionSince: since, actionUntil: since + 120 } }, enumerable: true } }) as World;
        for (const w of [world, laughing]) {
          const sw = w.men[man] as ManState;
          for (const stepped of [true, false]) {
            for (let seat = 0; seat < SEATS.length; seat++) {
              const ask = (share: Share): Face =>
                faceAt({ man, world: w, tick, config, performance: line(sw.lineId), lastPerformance: line(sw.lastLineId), seat: SEATS[seat]!, body: bodyOf(share, sw), stepped });
              const base = ask(SHARES[0]!);
              if (w === laughing) {
                out.laughs += 1;
                const plain = faceAt({ man, world, tick, config, performance: line(s.lineId), lastPerformance: line(s.lastLineId), seat: SEATS[seat]!, body: bodyOf(SHARES[0]!, s), stepped });
                if (s.action !== "laugh" && walked(plain) !== walked(base)) out.shook += 1;
              }
              for (const share of SHARES.slice(1)) {
                const f = ask(share);
                out.asked += 1;
                if (bits(f.shapes) !== bits(base.shapes)) out.reached += 1;
                if (walked(f) !== walked(base)) {
                  out.differ += 1;
                  if (!out.first) out.first = `${man}, tick ${tick}, seat ${seat}, ${stepped ? "stepped" : "smooth"}, ${w === laughing ? "a laugh laid on" : `"${s.action}"`}: ${walked(base)} with the share at nothing, ${walked(f)} with ${bits(share)}`;
                }
              }
            }
          }
        }
      }
    }
    console.log(`MEASURED night.first seed 2, a tick in every ${EVERY} of ${TICKS}, Vince and Donnie, ${SEATS.length} seats, stepped and smooth, as the night has him and in a laugh laid on: ${out.asked} askings with the share at other numbers; the shapes differ from the share at nothing in ${out.reached}; head, shoulders or breath differ in ${out.differ}${out.first ? ` (the first: ${out.first})` : ""}; of ${out.laughs} askings in a laugh laid on, the laugh itself moves head, shoulders or breath in ${out.shook}`);
    return out;
  })();
  return made;
};

describe("B6170: the body's share reaches the shapes of Vince's and of Donnie's face and never the turn a walked step reads", () => {
  it(`on the worlds of a night (night.first seed 2, a tick in every ${EVERY} of ${TICKS}), the faces' reader gives the same head, shoulders and breath, to the last bit, whatever the share`, async () => {
    const x = await readOf();
    expect(`${x.differ} askings where head, shoulders or breath differ with the share${x.first ? `: ${x.first}` : ""}`).toBe("0 askings where head, shoulders or breath differ with the share");
  }, 120000);
  it("the asking is a real one: the share does reach the shapes, and the laugh laid on does move the turn", async () => {
    const x = await readOf();
    expect(x.asked).toBeGreaterThan(20000);
    expect(x.reached).toBeGreaterThan(x.asked / 2);
    expect(x.shook).toBeGreaterThan(x.laughs / 4);
  }, 120000);
  it("Sal alone has a rule today; the key writes the share for a man with a rule and a mark for a man without, and asks for no share then", () => {
    expect(Object.keys(LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN)).toEqual(["Sal"]);
    expect([walkReadsShare("Vince"), walkReadsShare("Donnie"), walkReadsShare("Sal")]).toEqual([false, false, true]);
    const none = (): Share => {
      throw new Error("the share was asked for a man whose turn does not read it");
    };
    expect(walkShareKey("Vince", true, none)).toBe("-");
    expect(walkShareKey("Donnie", false, none)).toBe("-");
    expect(walkShareKey("Sal", true, () => ({ puff: 0.1, smile: 0, brow: -0, mouthOpen: 0.5 }))).toBe("0.1,0,-0,0.5");
    expect(walkShareKey("Sal", false, () => ({ puff: 0.1, smile: 0, brow: -0, mouthOpen: 0.5 }))).toBe("0.1,0,-0,-");
  });
  it("the cap on the head's downward pitch is the same number whatever the jaw for a man without a rule, in a laugh and out of one, eased or not", () => {
    for (const man of MEN) {
      for (const laugh of [true, false]) {
        for (const ease of [undefined, 0, 0.5, 1]) {
          for (let jaw = 0; jaw <= 1; jaw += 0.05) expect(downHeadPitchCapDeg(man, jaw, laugh, ease)).toBe(MAX_DOWN_HEAD_PITCH_DEG);
        }
      }
    }
    // and it does read the jaw for the man who has one (so that this row reads the road it says it reads)
    expect(downHeadPitchCapDeg("Sal", 0.24, true)).toBeLessThan(downHeadPitchCapDeg("Sal", 0.05, true));
  });
});
