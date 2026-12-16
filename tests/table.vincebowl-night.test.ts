// VINCE'S BOWL ON A PLAYED NIGHT (the lead's B8241, Dec 15, 2026: "the line actually fires on a natural route").
// tests/table.vincebowl lays the E4.08 entry into world.talk.speaking by hand. Here the whole night is played by
// the engine as the page plays it (startNight, preset night.first, seed 5, autoplay, no hand of the player's):
// the talk's own unit starts E4.08 through its moment E4.m02 (a calm shuffle in the late phase), and the table
// makes bowl.Vince on the next tick. MEASURED Dec 15, 2026 with this probe on seeds 2, 5 and 9: E4.08 was said
// on seeds 5 (tick 65821) and 9 (tick 99065) and not on seed 2 (that night was over at tick 67217 with E4.05
// his only E4 line); on both nights no place on the player's left was clear, so the bowl was held out, not
// taken (nobody's hand), and taken back. On both the line started on the tick the shuffle started, the game's
// deal_started came 240 ticks after it and Vince's first move of the game (look at his cards) 531 after it:
// the offer ends at the deal (the lead's B8247: his hand is the game's first), held out 153 ticks (2.55 s),
// and the bowl is put away 205 ticks before that move. A headset: UNKNOWN.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { VINCE_BOWL, vinceBowlWay } from "../src/scenes/table/vincebowl";

it("seed 5: the talk's unit says E4.08 once (speaker Vince, a line, not cut, moment E4.m02); the bowl is made the tick after the line starts, stands 20 ticks, rises, is carried to the hold point and held out; with no hand taking it, it is taken back when the game's deal starts, in no man's and no player's ownership, put away before Vince's first move of the game, and no shop.slide row was written", () => {
  const night = startNight({ preset: "night.first", seed: 5, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const starts = new Set<number>();
  let said: { speaker: string; what: string; cutTick: number | null; momentId?: string | null; startTick: number; endTick: number } | null = null;
  let madeAt = -1;
  let slides = 0;
  let lowest = Infinity;
  let end = -1;
  let gameMove = -1;
  let gameMoveIs = "";
  for (let n = 0; n < 400000 && !world.game.over; n++) {
    night.engine.step(1);
    for (const l of world.talk.speaking) {
      if (l.lineId !== "E4.08") continue;
      starts.add(l.startTick);
      said = { speaker: l.speaker, what: l.what, cutTick: l.cutTick, momentId: l.momentId, startTick: l.startTick, endTick: l.endTick };
    }
    const b = world.things.list.find((t) => t.id === VINCE_BOWL.id);
    if (b && madeAt < 0) madeAt = world.tick;
    if (b && b.where !== "away") lowest = Math.min(lowest, b.p[1]);
    for (const h of world.things.happened) if (h.what === "activity" && h.cue === "shop.slide" && h.id === VINCE_BOWL.id) slides++;
    const way = vinceBowlWay(world);
    if (way && way.back && end < 0) end = world.tick;
    const man = world.men.Vince as { action: string; actionSince: number };
    if (way && gameMove < 0 && ACTIONS[man.action]?.kind === "game") {
      gameMove = man.actionSince;
      gameMoveIs = man.action;
    }
    if (end >= 0 && (gameMove >= 0 || world.tick > end + 900)) break;
  }
  const way = vinceBowlWay(world);
  const b = world.things.list.find((t) => t.id === VINCE_BOWL.id);
  console.log(`NIGHT seed 5: E4.08 ${JSON.stringify(said)}, starts ${[...starts].join(",")}; bowl made on tick ${madeAt}; way ${JSON.stringify(way && { fromTick: way.fromTick, downTick: way.downTick, restTick: way.restTick, awayTick: way.awayTick, ended: way.ended, held: way.held, back: way.back, slid: way.slid, given: way.given })}; Vince's first move of the game after it: ${gameMoveIs} from tick ${gameMove}; taken back seen on tick ${end}; the bowl ${b ? `${b.where}, owner ${b.owner}` : "none"}; lowest it was ${lowest.toFixed(3)} m; shop.slide rows ${slides}`);
  expect([...starts].length, "E4.08 starts once").toBe(1);
  expect(said).not.toBeNull();
  expect(said!.speaker).toBe("Vince");
  expect(said!.what).toBe("line");
  expect(said!.cutTick).toBeNull();
  expect(said!.momentId).toBe("E4.m02");
  expect(way).not.toBeNull();
  expect(way!.madeTick, "the bowl made the tick after the line's start").toBe(said!.startTick + 1);
  // (read after the engine's step, whose tick is then one on)
  expect(madeAt).toBe(way!.madeTick + 1);
  expect(way!.lineStart).toBe(said!.startTick);
  expect(way!.held).toBe(true);
  expect(way!.slid).toBe(false);
  expect(way!.given).toBe(false);
  expect(way!.back).toBe(true);
  expect(way!.ended).toBe("deal");
  expect(way!.riseTick - way!.madeTick).toBe(20);
  expect(way!.downTick - said!.startTick, "held out from").toBe(87);
  expect(way!.restTick - way!.downTick, "held out for").toBe(153);
  expect(way!.awayTick! - way!.restTick, "the way back, and 20 ticks at origin").toBe(86);
  expect(gameMove, "Vince's first move of the game after the line").toBeGreaterThan(way!.awayTick!);
  expect(gameMove - way!.awayTick!).toBeGreaterThanOrEqual(120);
  expect(b!.where).toBe("away");
  expect(b!.owner).toBeNull();
  expect(slides).toBe(0);
  expect(lowest, "never under his rim's hiding place, never on the floor").toBeGreaterThanOrEqual(0.62 - 1e-9);
}, 900_000);
