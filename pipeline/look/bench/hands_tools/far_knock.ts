// The knock key's farthest case, measured (ruling B399, point 4).
//
// The knock key brings the fist down on the bare spot nearest the pointer (src/hands/bare.ts, bareSpotNear): the
// spots tried are a centimetre apart, up to 20 cm away in x and in z, so the farthest is 28.3 cm from the pointer.
// This run makes that case: the source is told of one wide flat thing that covers every spot tried but the far
// corner, the key is pressed, and the ticks from the press to the strike are counted. The same press with nothing
// in the way is run beside it. The world the hands strike is the bench's bare table: the strike is on felt.
//
//   npx tsx pipeline/look/bench/hands_tools/far_knock.ts --out <file.json>
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { config } from "../../../../src/core/config";
import type { Vec3, World } from "../../../../src/core/world";
import { handsBench } from "../../../../src/hands/bench";
import { CURLS, knockPose } from "../../../../src/hands/poses";
import type { TablePort, ThingShape } from "../../../../src/hands/port";
import { handPoints } from "../../../../src/hands/skeleton";
import { mouseHands, mouseKeys } from "../../../../src/hands/sources/mouse";
import { moreOf } from "../../../../src/hands/system";

const flag = (name: string, d: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1]! : d; };
const out = resolve(process.cwd(), flag("out", "out/work/far_knock.json"));
const hz = config.clock.tickHz;
const feltY = config.seat.tableHeightM;
const KNOCK = mouseKeys.keys.find((k) => k.do === "knock")!.codes[0]!;
const AIM: Vec3 = [0.1, feltY, 0.36];
const CORNER: Vec3 = [AIM[0] - 0.2, feltY, AIM[2] - 0.2];
const CLEAR_M = 0.006; // bare.ts, KEY_KNOCK_CLEAR_M

const run = (covered: boolean) => {
  const bench = handsBench({ seed: 5 });
  bench.world.ui.screen = "seated";
  // the fist's points about the knuckle put on the spot, as bareSpotNear takes them
  const pose = knockPose("right", config, AIM, 0);
  const pts = handPoints("right", { p: pose.p, q: pose.q }, 0, CURLS.knock);
  const about = [...pts.knuckles, ...pts.tips.slice(1)].map((p) => [p[0] - AIM[0], p[2] - AIM[2]] as const);
  // one wide disc whose edge runs square to the diagonal, between the corner spot (28.28 cm) and the next (27.58 cm)
  const u = [Math.SQRT1_2, Math.SQRT1_2] as const; // from the corner toward the pointer
  const most = Math.max(...about.map((o) => o[0] * u[0] + o[1] * u[1]));
  const edge = 0.2793 - CLEAR_M - most;
  const R = 50;
  const cover: ThingShape = { id: "bench.cover", kind: "house_card", p: [AIM[0] + u[0] * (R - edge), feltY, AIM[2] + u[1] * (R - edge)], q: [0, 0, 0, 1], radius: R, halfHeight: 0.0005, flat: true, where: "table" };
  const port: TablePort = covered ? { ...bench.table.port, all: (w: Readonly<World>) => [...bench.table.port.all(w), cover] } : bench.table.port;
  const mouse = mouseHands(config, port);
  bench.engine.setSource(mouse);
  let struck: { tick: number; at: Vec3; speed: number } | null = null;
  const tick = () => {
    const w = bench.tick();
    for (const k of moreOf(w).knocks) if (!struck) struck = { tick: w.tick - 1, at: k.at as Vec3, speed: k.speed };
  };
  // the pointer glides to the aim and rests there
  let x = 0, y = -0.2;
  const s = mouse.screenOf(AIM)!;
  const n = Math.round(0.5 * hz);
  for (let i = 1; i <= n; i++) { const e = i / n; mouse.push(bench.world.tick, { type: "move", x: x + (s[0] - x) * e, y: y + (s[1] - y) * e }); tick(); }
  x = s[0]; y = s[1];
  for (let i = 0; i < Math.round(0.6 * hz); i++) tick();
  const handAt = [...bench.world.hands.right.wrist.p];
  const pressTick = bench.world.tick;
  mouse.push(pressTick, { type: "key", code: KNOCK, down: true });
  for (let i = 0; i < Math.round(0.05 * hz); i++) tick();
  mouse.push(bench.world.tick, { type: "key", code: KNOCK, down: false });
  for (let i = 0; i < 4 * hz && !struck; i++) tick();
  const st = struck as { tick: number; at: Vec3; speed: number } | null;
  return {
    covered,
    pointer: AIM,
    wristAtPress: handAt,
    pressTick,
    strikeTick: st ? st.tick : null,
    ticksFromPressToStrike: st ? st.tick - pressTick : null,
    secondsFromPressToStrike: st ? Number(((st.tick - pressTick) / hz).toFixed(3)) : null,
    struckAt: st ? st.at : null,
    struckFromPointerM: st ? Number(Math.hypot(st.at[0] - AIM[0], st.at[2] - AIM[2]).toFixed(4)) : null,
    strikeSpeed: st ? st.speed : null,
  };
};

const git = (...g: string[]) => execFileSync("git", g, { encoding: "utf8" }).trim();
const changes = git("status", "--porcelain");
const result = {
  what: "the knock key: ticks from the press to the strike, the bare spot at the pointer and the farthest spot tried (28.3 cm from it)",
  commit: git("rev-parse", "HEAD") + (changes.length > 0 ? "+changes" : ""),
  tickHz: hz,
  cornerSpot: CORNER,
  atPointer: run(false),
  farthest: run(true),
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(result, null, 1) + "\n");
console.log(JSON.stringify(result));
