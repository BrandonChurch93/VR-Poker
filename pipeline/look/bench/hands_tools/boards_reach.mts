// The mouse's path to a second order that the shop serves to the boards (B4453): night.later, seed 1987, the mouse's
// hands, `shop.buy:whiskey_bottle` on step 30 and `shop.buy:peanuts` on step 590 (the second table builder's probe).
// Nothing is drawn. Run from the repo dir on a tree of the join's line:
//   npx tsx pipeline/look/bench/hands_tools/boards_reach.mts view    every look a drag can give: where the bowl is on the picture
//   npx tsx pipeline/look/bench/hands_tools/boards_reach.mts press   the look turned to it, a press on it, then the carry
//   VRPOKER_HANDS_HOVER=0 ... press                                  the same with the hand sent past the arm's length
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const { config } = await import(`${R}src/core/config`);
const { mouseHands } = await import(`${R}src/hands/sources/mouse`);
const { tablePort } = await import(`${R}src/hands/table-port`);
const { eyesFovDegrees, gameViews } = await import(`${R}src/capture/views`);
const { shoulderOf } = await import(`${R}src/hands/sleeve`);
const f3 = (p: readonly number[]) => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const feltY = config.seat.tableHeightM;
const make = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const aspect = 1280 / 720;
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, aspect), aspect, ahead });
  let n = 0;
  const source = { ...mouse, at(tick: number, w: unknown) { const i = (mouse as any).at(tick, w); if (n === 30) i.presses.push("shop.buy:whiskey_bottle"); if (n === 590) i.presses.push("shop.buy:peanuts"); n++; return i; } };
  night.setSource(source as any);
  night.engine.step(1200);
  const bowl = () => world.things.list.find((t: any) => t.id === "bought.2") as any;
  return { night, world, mouse: mouse as any, bowl };
};
const mode = process.argv[2];
if (mode === "view") {
  // every look the mouse can give: a drag on empty space from the pointer's place (ex, ey) by (dx, dy)
  const rows: string[] = [];
  let seen = 0, tried = 0, best: { s: number[]; dx: number; dy: number } | null = null;
  const base = make();
  const p = base.bowl().p;
  console.log(`the bowl ${base.bowl().id} ${base.bowl().where} at ${f3(p)}; right shoulder ${f3(shoulderOf("right", config))} ${(dist(p, shoulderOf("right", config)) * 1000).toFixed(0)} mm, left shoulder ${f3(shoulderOf("left", config))} ${(dist(p, shoulderOf("left", config)) * 1000).toFixed(0)} mm; felt at ${feltY}`);
  const s0 = base.mouse.screenOf(p);
  console.log(`at the look the seat starts with: on the picture at ${s0 ? `(${s0[0].toFixed(2)}, ${s0[1].toFixed(2)})` : "behind the eyes"} (inside is -1 to 1 both ways)`);
  for (const dx of [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1]) for (const dy of [-1, -0.5, 0, 0.5, 1]) {
    const { world, mouse, night, bowl } = dx === 0 && dy === 0 ? base : make();
    // the drag is made in two halves so that each stays inside the picture: from (-dx/2, -dy/2) to (dx/2, dy/2)
    mouse.push(world.tick, { type: "move", x: -dx / 2, y: -dy / 2 });
    night.engine.step(1);
    mouse.push(world.tick, { type: "down" });
    night.engine.step(1);
    mouse.push(world.tick, { type: "move", x: dx / 2, y: dy / 2 });
    night.engine.step(1);
    mouse.push(world.tick, { type: "up" });
    night.engine.step(2);
    const held = world.hands.left.holds ?? world.hands.right.holds;
    const s = mouse.screenOf(bowl().p);
    tried++;
    const inside = !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
    if (inside) { seen++; if (!best || Math.hypot(s![0], s![1]) < Math.hypot(best.s[0]!, best.s[1]!)) best = { s: s!, dx, dy }; }
    rows.push(`drag (${dx}, ${dy})${held ? ` [took ${held}]` : ""}: ${s ? `(${s[0].toFixed(2)}, ${s[1].toFixed(2)})` : "behind"}${inside ? " IN" : ""}`);
  }
  for (let i = 0; i < rows.length; i += 5) console.log(rows.slice(i, i + 5).join(" | "));
  console.log(`inside the picture at ${seen} of ${tried} looks; nearest the middle: ${best ? `drag (${best.dx}, ${best.dy}) at (${best.s[0]!.toFixed(2)}, ${best.s[1]!.toFixed(2)})` : "none"}`);
}
if (mode === "press") {
  const { world, mouse, night, bowl } = make();
  const look = (dx: number, dy: number) => {
    mouse.push(world.tick, { type: "move", x: -dx / 2, y: -dy / 2 }); night.engine.step(1);
    mouse.push(world.tick, { type: "down" }); night.engine.step(1);
    mouse.push(world.tick, { type: "move", x: dx / 2, y: dy / 2 }); night.engine.step(1);
    mouse.push(world.tick, { type: "up" }); night.engine.step(2);
  };
  look(1, -1);
  const home = [...bowl().p];
  const s = mouse.screenOf(home)!;
  const inAll = (tablePort as any).all(world).some((x: any) => x.id === "bought.2");
  console.log(`look dragged (1, -1): the bowl on the picture at (${s[0].toFixed(3)}, ${s[1].toFixed(3)}); the port's list of things a hand may take holds it: ${inAll}`);
  const sy = Math.max(-1, Math.min(1, s[1]));
  mouse.push(world.tick, { type: "move", x: s[0], y: sy });
  night.engine.step(5);
  const t0 = world.tick;
  mouse.push(world.tick, { type: "down" });
  let heldAt = -1, side = "";
  const line = (k: number) => {
    const b = bowl();
    const w = (["left", "right"] as const).map((x) => `${x} wrist ${f3(world.hands[x].wrist.p)} ${(dist(world.hands[x].wrist.p, shoulderOf(x, config)) * 1000).toFixed(0)} mm from its shoulder, holds ${String(world.hands[x].holds)}`).join("; ");
    console.log(`  +${k}: bowl ${b.where} ${f3(b.p)} moved ${(dist(b.p, home) * 1000).toFixed(1)} mm; ${w}`);
  };
  for (let k = 1; k <= 400; k++) {
    night.engine.step(1);
    for (const x of ["left", "right"] as const) if (heldAt < 0 && world.hands[x].holds === "bought.2") { heldAt = k; side = x; }
    if (k === heldAt || [1, 30, 60, 120, 200, 400].includes(k)) line(k);
    if (heldAt > 0 && k >= heldAt + 30) break;
  }
  console.log(heldAt > 0 ? `the ${side} hand holds the bowl ${heldAt} ticks after the button went down (tick ${t0})` : `no hand holds the bowl in 400 ticks after the button went down (tick ${t0}); looking instead: the bowl now on the picture at ${JSON.stringify(mouse.screenOf(bowl().p)?.map((v: number) => +v.toFixed(2)))}`);
  if (heldAt > 0) {
    // carried up over the felt: the pointer goes to places of the picture with the button down
    for (const [x, y] of [[-0.3, 0.3], [-0.6, 0.8], [0, 0.9]] as const) {
      mouse.push(world.tick, { type: "move", x, y });
      night.engine.step(90);
      const b = bowl();
      console.log(`  pointer (${x}, ${y}), 90 ticks: bowl ${b.where} ${f3(b.p)}, ${((b.p[1] - feltY) * 1000).toFixed(0)} mm over the felt's height, ${(Math.hypot(b.p[0], b.p[2]) * 1000).toFixed(0)} mm from the table's middle; held by ${String(world.hands.left.holds === "bought.2" ? "left" : world.hands.right.holds === "bought.2" ? "right" : "none")}`);
    }
    mouse.push(world.tick, { type: "up" });
    night.engine.step(240);
    const b = bowl();
    console.log(`  button up, 240 ticks: bowl ${b.where} ${f3(b.p)}, upright ${(1 - 2 * (b.q[0] ** 2 + b.q[2] ** 2)).toFixed(3)}; hands hold ${String(world.hands.left.holds)}, ${String(world.hands.right.holds)}`);
  }
}
