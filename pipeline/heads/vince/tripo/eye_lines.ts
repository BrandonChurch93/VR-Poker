// Where each of Vince's eyeballs' painted disc points against the line from the ball's middle to what he looks at, as the game
// turns the balls (lead's B2209 (4)). It reads; it changes no file of the game.
//   cd <worktree of the game at the heads' merge> && npx tsx <this file> <folder with the pair> <discs json> <out json>
// Runs in the game's worktree and reads the game's own code, as tests/scene.men.heads.test.ts joins him: the body's file of the
// tier from public/assets/men, the head's file from the pair's folder, joinVince + seatVince, then drawAt at every puppet step of
// ticks 600 to 834 with the look written by hand into his slice (since tick 0) and the eyes' small darts stopped by the first tell
// of faces.live.stillTells. Two looks: "You" (the point is the seat's eyes) and "cards" (the point is the men's system's own
// lookPointOf("cards")). <discs json> holds each ball's painted disc's middle as a direction in the ball's own axes (eye_lines.py).
// Written per tier, look, tick and eye: the angle between the disc's direction in the room and the line from the ball's middle to
// the look's point; that angle parted, in the axes of the ball's parent, into to his left and down; the same for the ball's turn
// with its rest turn taken off (what scene.men.heads's row reads) and for the ball's own +z (the axis its rings are laid about);
// the turn the faces' reader gave the eye.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const main = async (): Promise<void> => {
  const [pair, discsFile, out] = process.argv.slice(2);
  const at = (p: string) => pathToFileURL(resolve(process.cwd(), p)).href;
  const THREE = await import("three");
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { config } = await import(at("src/core/config.ts"));
  const { seatEyes } = await import(at("src/core/headset.ts"));
  const { emptyWorld } = await import(at("src/core/world.ts"));
  const { headOf } = await import(at("src/faces/head.ts"));
  const { joinVince, seatVince } = await import(at("src/scenes/vince/built/man.ts"));
  const { VINCE } = await import(at("src/scenes/vince/character.ts"));
  const { lookPointOf } = await import(at("src/scenes/sal/puppet/system.ts"));
  const discs = JSON.parse(readFileSync(discsFile!, "utf8")) as Record<string, Record<string, number[]>>;
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  const parseGlb = (file: string): Promise<{ scene: any; animations: any[] }> =>
    new Promise((ok, no) => {
      const b = readFileSync(file);
      new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (x: any) => ok({ scene: x.scene, animations: x.animations }), no);
    });
  const DEG = 180 / Math.PI;
  const doc: Record<string, unknown> = { stillTell: config.faces.live.stillTells[0], seatEyes: seatEyes(config), tiers: {} };
  for (const tier of ["film", "rough"] as const) {
    const [body, headFile] = await Promise.all([parseGlb(`public/assets/men/vince-body.${tier}.glb`), parseGlb(`${pair}/vince-head.${tier}.glb`)]);
    const head = headOf("Vince", tier, headFile.scene);
    const m = joinVince({ config, body: body.scene, animations: body.animations, tier, head });
    seatVince(m, config);
    const looks: Record<string, unknown> = {};
    for (const look of ["You", "cards"] as const) {
      const world = emptyWorld(config, 7);
      const point: number[] = look === "You" ? seatEyes(config) : lookPointOf("cards", VINCE, world.men.Vince, world, { config });
      Object.assign(world.men.Vince, { lookAt: look, lookPoint: point, lookFromPoint: point, lookSince: 0, tells: [config.faces.live.stillTells[0]] });
      const ticks: unknown[] = [];
      for (let tick = 600; tick < 840; tick += 6) {
        const face = m.drawAt(world, tick).face!;
        m.root.updateMatrixWorld(true);
        const row: Record<string, unknown> = { tick, away: face.gaze.away, held: face.gaze.held, point: face.gaze.point, shapes: Object.fromEntries(Object.entries(face.shapes).filter(([k, v]) => k.startsWith("eye") && (v as number) > 0.0005).map(([k, v]) => [k, Math.round((v as number) * 1e4) / 1e4])) };
        for (const side of ["left", "right"] as const) {
          const eye = m.head!.eyes[side]!;
          const p = eye.getWorldPosition(new THREE.Vector3());
          const q = eye.getWorldQuaternion(new THREE.Quaternion());
          const pq = eye.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
          const line = new THREE.Vector3(...(face.gaze.point as [number, number, number])).sub(p).normalize();
          const parted = (v: any) => { const l = v.clone().applyQuaternion(pq); return [Math.atan2(l.x, l.z) * DEG, Math.asin(Math.max(-1, Math.min(1, -l.y))) * DEG]; };
          const say = (v: any) => { const a = parted(v), b = parted(line); return { offLineDeg: +(v.angleTo(line) * DEG).toFixed(3), toHisLeftOfTheLineDeg: +(a[0]! - b[0]!).toFixed(3), underTheLineDeg: +(a[1]! - b[1]!).toFixed(3) }; };
          const d = discs[tier]![side]!;
          const disc = new THREE.Vector3(d[0], d[1], d[2]).normalize().applyQuaternion(q);
          const restOff = new THREE.Vector3(0, 0, 1).applyQuaternion(m.head!.eyeRest[side].clone().invert()).applyQuaternion(q);
          const lp = parted(line);
          row[side] = { disc: say(disc), ownZ: say(new THREE.Vector3(0, 0, 1).applyQuaternion(q)), restTurnTakenOff: say(restOff), lineInTheParentsAxes: { toHisLeftDeg: +lp[0]!.toFixed(3), downDeg: +lp[1]!.toFixed(3) }, readersTurn: { yawToHisLeftDeg: +(face.eyes[side].yaw * DEG).toFixed(3), pitchDownDeg: +(face.eyes[side].pitch * DEG).toFixed(3) }, ballsMiddleInTheRoom: p.toArray().map((x: number) => +x.toFixed(5)) };
        }
        ticks.push(row);
      }
      looks[look] = { point, ticks };
    }
    (doc.tiers as Record<string, unknown>)[tier] = looks;
  }
  writeFileSync(out!, JSON.stringify(doc, null, 1) + "\n");
};
main().catch((e) => { console.error(e); process.exit(1); });
