# Lays the fifth row of tests/scene.sal.draw-cost.test.ts (Report 180: the body's tree built by itself in a draw).
p='tests/scene.sal.draw-cost.test.ts'; s=open(p).read()
assert 'the body\'s tree built by itself' not in s
s += r'''
// The lead's B4187: where the ms of "shuffle (cut in)" go. With both wrists at their limits and his hands nearer
// than 76 mm (a shuffle, a look at his cards, a push of the pot) the wrist's guard (wrist.ts) swings his forearms
// in up to 8 + 8 + 1 tries, and for each try it built the body's whole tree again though only the forearms were
// turned: on the 76 draws of "shuffle (cut in)" in seed 2's dearest 1,000 ticks, film, 54.58 builds of the body's
// tree a draw inside the guard, 0.709 of the guard's 1.358 ms a draw (Report 180).
// This row counts, from here alone and with no switch in the source, the times in a draw the body's tree is built
// BY ITSELF: by a call on the body object that is not part of a build of the whole man's tree from above. The
// body object's own tree-building call is wrapped, and each of its parents' (to know a build from above).
// It asks that over the night that is no more than BY_ITSELF_A_DRAW_AT_MOST a draw, and, so that it cannot pass on
// nothing counted, that it is over 0 on more than DRAWS_WITH_AT_LEAST draws.
// MEASURED on scratch, Dec 8, 2026, 4:12 PM MT, seed 2, film, 71,632 draws: before the mend 146,897 in all (2.051
// a draw), on 14,700 draws, 2,643 draws with more than 16; with the mend 25,805 (0.360 a draw), on the same
// 14,700 draws, 1 draw with more than 16. The most in one draw is at tick 9,668 on both trees ("idle (cut in)"
// since 9,668: 400 before, 111 with the mend): that draw calls the guard 111 times, which is not this row's and
// is not mended here.
// SEEN FAILING, Dec 8, 2026:
//   on the tree before the mend (this row's own commit): SEENFAILING
describe("the body's tree built by itself in a draw (B4187)", () => {
  const SEED = 2;
  const BY_ITSELF_A_DRAW_AT_MOST = 0.5;
  const DRAWS_WITH_AT_LEAST = 1_000;
  it(`film: on night.first seed ${SEED} the body's tree is built by itself no more than ${BY_ITSELF_A_DRAW_AT_MOST} times a draw`, async () => {
    const read = await readTheList();
    expect(read.linesTimed, "the list is read: this is the page's night").toBeGreaterThan(0);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const root = new THREE.Group();
    const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "film", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
    stage.scene.add(root);
    const noStandIn = (): never => {
      throw new Error("stand-in asked");
    };
    let joined: Awaited<ReturnType<typeof joinFromDisk>> | null = null;
    const sal = await builtSal({ site: "/", standIn: noStandIn, load: async () => (joined = await joinFromDisk("film")) })(SAL, stage, ctx);
    const man = joined as Awaited<ReturnType<typeof joinFromDisk>> | null;
    if (!man) throw new Error("Sal was not joined");
    // The body: the object under his root that holds his bones (what man.ts hands to the wrist's guard).
    let body: THREE.Object3D = man.bones[0]!;
    while (body.parent && body.parent !== man.root) body = body.parent;
    expect(body.parent, "the body stands under his root").toBe(man.root);
    let fromAbove = 0;
    let byItself = 0;
    let parents = 0;
    for (let a: THREE.Object3D | null = body.parent; a; a = a.parent) {
      const was = a.updateMatrixWorld;
      a.updateMatrixWorld = function (this: THREE.Object3D, force?: boolean): void {
        fromAbove++;
        try {
          was.call(this, force);
        } finally {
          fromAbove--;
        }
      };
      parents++;
    }
    const wasBody = body.updateMatrixWorld;
    body.updateMatrixWorld = function (this: THREE.Object3D, force?: boolean): void {
      if (fromAbove === 0) byItself++;
      wasBody.call(this, force);
    };
    const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
    const world = n.engine.world;
    let draws = 0;
    let all = 0;
    let drawsWith = 0;
    let over16 = 0;
    let most = 0;
    let mostAt = "";
    while (!world.game.over) {
      n.engine.step(1);
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed: SEED, tier: "film", diagnostic: "none", captions: false };
      byItself = 0;
      sal.draw(world, f);
      draws++;
      all += byItself;
      if (byItself > 0) drawsWith++;
      if (byItself > 16) over16++;
      if (byItself > most) {
        most = byItself;
        mostAt = `tick ${world.tick}, "${world.men.Sal.action}" since ${world.men.Sal.actionSince}`;
      }
    }
    sal.dispose?.();
    console.log(`THE BODY'S TREE BUILT BY ITSELF, film: seed ${SEED}, ${draws} draws (${read.said.split(":")[0]}); ${parents} parents over the body; built by itself ${all} times in all, ${(all / draws).toFixed(3)} a draw, on ${drawsWith} draws; draws with more than 16: ${over16}; the most in one draw ${most} at ${mostAt}`);
    expect(drawsWith, "draws on which the body's tree is built by itself: with none nothing was counted").toBeGreaterThan(DRAWS_WITH_AT_LEAST);
    expect(all / draws, `times a draw the body's tree is built by itself over the night (${all} in ${draws} draws; the most in one draw ${most} at ${mostAt})`).toBeLessThanOrEqual(BY_ITSELF_A_DRAW_AT_MOST);
  }, 300_000);
});
'''
open(p,'w').write(s)
print('row laid')
