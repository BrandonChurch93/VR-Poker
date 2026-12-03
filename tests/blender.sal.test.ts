// SAL'S BUILT BODY, READ FROM THE BUILT FILE (pipeline/blender/sal; the lead, B209 and B218).
// The files are made by `bash pipeline/blender/sal/make_body.sh` (or `... make_body.sh quick`) into out/work/sal/,
// which is git-ignored. With no file on the machine the tests are SKIPPED and say so. A skip is not a pass: run the
// line above first. SAL_BODY_DIR names another folder of built files.
//
// What this file MEASURES on the built file and its record:
//   1. THE COLOURS. Each of the 8 materials' `pbrMetallicRoughness.baseColorFactor` is `body.json`'s colour (a screen
//      value) turned to linear light, to 0.002. glTF reads that field as linear light, so a screen value written
//      there as it stands draws lighter than `body.json` says. THE SKIN HAS ONE NUMBER (the lead, Dec 2, 2026):
//      `body.json` holds no colour for `sal_clay_skin`, only the name of the key the head reads,
//      `config/look.json` `materials.clay.colourA`, and the file's skin is that key's colour.
//   2. THE CIGAR'S STEPS. The key `cigar` of the record is in the four performances in which a hand takes the cigar
//      from his mouth, gives the steps of the hand-over's table, and is in no other performance. The take (`close`)
//      and the return (`back`) are the SECOND step of a held pose, so his head stands still when the cigar changes
//      hands (the scene's owner, Dec 2, 2026); `away` and `leaves` are the first step of the pose after.
//   3. WHICH ASKED ACTION A PERFORMANCE SHOWS. The key `shows` is in every row; the words are those of the game's
//      own lists (`src/scenes/sal/character.ts`, `business`, and the puppet's actions "ante" and "match the keys");
//      "puff his cigar" has three different moves and "square the deck" one, and his tell is not one of the puffs;
//      "ante" has three different moves and "match the keys" one, as the game asks them of him.
//   4. A HAND BEFORE HIS FACE. Every row says how much of the face's box a hand covers from the player's eye and how
//      far it stands over the line of his mouth; in the rows that take the cigar out the hand at the cigar stays
//      under 0.25 of the box at every held pose.
//   5. THE HEAD'S ONE NUMBER (the lead, B258 and B262). `body.json` `headMount.scale` is the scale of the node
//      `sal_head_mount` in both built files, on all three axes, and nowhere else; the head's drawn width (the head
//      file's own width times that number, MEASURED at build time) over the shoulder corners is what the one rule of
//      HANDOVER.md A.6.1 gives: 0.393 before, times the number. P1's share by the same rule is 0.479.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SAL } from "../src/scenes/sal/character";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";

const DIR = process.env.SAL_BODY_DIR ?? "out/work/sal";
const FILM = `${DIR}/sal-body.film.glb`;
const ROUGH = `${DIR}/sal-body.rough.glb`;
const RECORD = `${DIR}/record.seated.film.json`;
const BODY = "pipeline/blender/sal/body.json";
const SKIN_KEY = "config/look.json materials.clay.colourA";

/** A colour of body.json as three screen values: its own three numbers, or the key of config/look.json it names. */
const screenOf = (colour: number[] | string): number[] => {
  if (typeof colour !== "string") return colour;
  const [file, key] = colour.split(" ");
  let v: unknown = JSON.parse(readFileSync(file, "utf8"));
  for (const k of key.split(".")) v = (v as Record<string, unknown>)[k];
  expect(v, `${colour} is written as #rrggbb`).toMatch(/^#[0-9a-fA-F]{6}$/);
  return [1, 3, 5].map((i) => parseInt((v as string).slice(i, i + 2), 16) / 255);
};

/** The 9 material names (HANDOVER.md, section 0.3; kept as they are, B202; waistcoat split in Call 239) with the meshes that wear them. */
const NAMES: Record<string, string[]> = {
  sal_clay_skin: ["sal_body"],
  sal_cloth_shirt: ["sal_shirt"],
  sal_cloth_tie: ["sal_tie"],
  sal_cloth_waistcoat: ["sal_waistcoat"],
  sal_cloth_pinstripe: ["sal_jacket", "sal_trousers"],
  sal_button: ["sal_buttons"],
  sal_cloth_square: ["sal_pocket_square"],
  sal_leather_shoe: ["sal_shoes"],
  sal_metal_ring: ["sal_ring"],
};

/** A screen value (sRGB, 0 to 1) turned to linear light: the rule of the sRGB standard (IEC 61966-2-1). */
const toLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

interface FileDoc {
  materials?: { name?: string; pbrMetallicRoughness?: { baseColorFactor?: number[]; baseColorTexture?: unknown } }[];
  meshes?: { name?: string; primitives: { material?: number }[] }[];
  textures?: unknown[];
  animations?: { name?: string }[];
  nodes?: { name?: string; scale?: number[]; children?: number[] }[];
}
const docOf = (file: string): FileDoc => {
  const bytes = readFileSync(file);
  expect(bytes.toString("latin1", 0, 4)).toBe("glTF");
  const size = bytes.readUInt32LE(12);
  expect(bytes.toString("latin1", 16, 20)).toBe("JSON");
  return JSON.parse(bytes.toString("utf8", 20, 20 + size)) as FileDoc;
};

interface Mark { step: number; seconds: number; pose: string }
interface Row {
  name: string;
  id: string;
  steps: number;
  moveSha: string;
  held: number[];
  heldNames: string[];
  handCoversFaceShare?: { L: number; R: number };
  handCoversFaceAtHeld?: { L: number[]; R: number[] };
  handOverMouthLineM?: { L: number; R: number };
  handOverMouthLineAtHeld?: { L: number[]; R: number[] };
  shows?: string[];
  cigar?: { node: string; close: Mark; away: Mark; back: Mark; leaves: Mark };
}
const rowsOf = (): Row[] => (JSON.parse(readFileSync(RECORD, "utf8")) as { actions: { performances: Row[] } }).actions.performances;
const stepHz = (): number => (JSON.parse(readFileSync("config/showcase.json", "utf8")) as { clock: { puppetStepHz: number } }).clock.puppetStepHz;

describe("Sal's built body: the colours of its 8 materials are body.json's, in linear light", () => {
  const colours = JSON.parse(readFileSync(BODY, "utf8")).names as Record<string, [string, string, number[] | string] | string>;
  it("the skin has one number: body.json names the head's key of config/look.json and keeps no colour of its own", () => {
    for (const mesh of NAMES.sal_clay_skin) expect((colours[mesh] as [string, string, number[] | string])[2]).toBe(SKIN_KEY);
    for (const [mesh, entry] of Object.entries(colours)) {
      if (mesh === "note" || typeof entry === "string") continue;
      if (entry[0] !== "sal_clay_skin") expect(Array.isArray(entry[2]), `${mesh} keeps its own three numbers`).toBe(true);
    }
    expect(screenOf(SKIN_KEY).length).toBe(3);
  });
  for (const file of [FILM, ROUGH]) {
    const there = existsSync(file);
    it.skipIf(!there)(`${file}: 8 materials, each named, none with a picture, each mesh wearing its own`, () => {
      const doc = docOf(file);
      expect((doc.materials ?? []).map((m) => m.name).sort()).toEqual(Object.keys(NAMES).sort());
      expect(doc.textures ?? []).toEqual([]);
      for (const [slot, meshes] of Object.entries(NAMES)) {
        for (const mesh of meshes) {
          const m = (doc.meshes ?? []).find((x) => x.name === mesh);
          expect(m, `the mesh ${mesh}`).toBeDefined();
          for (const p of m!.primitives) expect(doc.materials![p.material!].name, `${mesh} wears`).toBe(slot);
        }
      }
    });
    it.skipIf(!there)(`${file}: every baseColorFactor is body.json's colour turned to linear light, to 0.002`, () => {
      const doc = docOf(file);
      for (const [slot, meshes] of Object.entries(NAMES)) {
        const entry = colours[meshes[0]] as [string, string, number[] | string];
        expect(entry[0], `body.json names the slot of ${meshes[0]}`).toBe(slot);
        // every mesh that wears the slot says the same colour in body.json
        for (const mesh of meshes) expect((colours[mesh] as [string, string, number[] | string])[2], `${mesh} in body.json`).toEqual(entry[2]);
        const material = doc.materials!.find((m) => m.name === slot)!;
        // glTF: with no baseColorFactor in the file the factor is 1, 1, 1, 1
        const factor = material.pbrMetallicRoughness?.baseColorFactor ?? [1, 1, 1, 1];
        expect(material.pbrMetallicRoughness?.baseColorTexture, `${slot} has no picture`).toBeUndefined();
        screenOf(entry[2]).forEach((screen, k) => {
          expect(Math.abs(factor[k] - toLinear(screen)), `${slot}, number ${k}: the file ${factor[k]}, body.json ${screen} as linear light ${toLinear(screen).toFixed(4)}`).toBeLessThanOrEqual(0.002);
        });
        expect(factor[3]).toBe(1);
      }
    });
  }
});

describe("Sal's built body: the record says when a hand has the cigar, and which asked action a row shows", () => {
  const there = existsSync(RECORD) && existsSync(FILM);

  it.skipIf(!there)("every performance of the record is an animation of the film file, by name", () => {
    const names = new Set((docOf(FILM).animations ?? []).map((a) => a.name));
    const rows = rowsOf();
    expect(rows.length).toBe(names.size);
    for (const r of rows) expect(names.has(r.name), r.name).toBe(true);
  });

  it.skipIf(!there)("`cigar` is in the four performances that take it out, with the hand-over's steps, and in no other", () => {
    const hz = stepHz();
    // HANDOVER.md, section 0.3, "THE CIGAR": the fingers close, the hand is away with it, back at the mouth, gone again
    const asked: Record<string, [number, string, number, string, number, string, number, string]> = {
      "sal.action.idle-at-the-table.2": [6, "puff_reach", 12, "cigar_out", 50, "puff_reach", 57, "puff_away"],
      "sal.action.sip.1": [10, "glass_grab", 16, "glass_up", 43, "glass_grab", 49, "table"],
      "sal.action.sip.2": [10, "glass_grab", 14, "glass_swirl_a", 55, "glass_grab", 61, "table"],
      "sal.action.sip.3": [10, "glass_grab", 14, "glass_up", 26, "glass_grab", 31, "table"],
    };
    const rows = rowsOf();
    expect(rows.filter((r) => r.cigar !== undefined).map((r) => r.name).sort()).toEqual(Object.keys(asked).sort());
    for (const [name, a] of Object.entries(asked)) {
      const row = rows.find((r) => r.name === name)!;
      const c = row.cigar!;
      expect(c.node).toBe("sal_hold_R");
      const got = [c.close, c.away, c.back, c.leaves];
      got.forEach((mark, k) => {
        expect(mark.step, `${name}, mark ${k}`).toBe(a[2 * k]);
        expect(mark.pose, `${name}, mark ${k}`).toBe(a[2 * k + 1]);
        expect(Math.abs(mark.seconds - mark.step / hz), `${name}, mark ${k}: seconds are the step over ${hz}`).toBeLessThanOrEqual(0.00006);
        // `away` and `leaves` are the first step of a held pose of the row's own list; the take (`close`) and the
        // return (`back`) are the step AFTER the first, so nothing of him moves when the cigar changes hands, and
        // the pose after it begins later still (the pose is held at least two steps)
        const still = k === 0 || k === 2;
        const at = row.held.indexOf(still ? mark.step - 1 : mark.step);
        expect(at, `${name}, mark ${k} is ${still ? "the second step of a held pose" : "a held step"}`).toBeGreaterThanOrEqual(0);
        expect(row.heldNames[at]).toBe(mark.pose);
        if (still) expect(row.held[at + 1], `${name}, mark ${k}: the pose is still held`).toBeGreaterThan(mark.step);
      });
      expect(c.close.step).toBeLessThan(c.away.step);
      expect(c.away.step).toBeLessThan(c.back.step);
      expect(c.back.step).toBeLessThan(c.leaves.step);
      expect(c.leaves.step).toBeLessThan(row.steps);
    }
  });

  it.skipIf(!there)("`shows` is in every row, in the game's own words; three different puffs, one squaring of the deck, the tell not among them", () => {
    const words = SAL.business.map((b) => b.action);
    // the two actions the game asks of him at `ante_paid` and `keys_matched` (src/scenes/sal/puppet/respond.ts), by
    // the puppet's own names, with as many different moves as the puppet has variants of each
    const game = ["ante", "match the keys"];
    for (const w of game) expect(ACTIONS[w], `the puppet has the action "${w}"`).toBeDefined();
    const rows = rowsOf();
    for (const r of rows) {
      expect(Array.isArray(r.shows), `${r.name} has the key`).toBe(true);
      for (const w of r.shows!) expect([...words, ...game], `${r.name} shows "${w}"`).toContain(w);
    }
    const showing = (w: string) => rows.filter((r) => r.shows!.includes(w));
    // every asked action of Sal's own business has a performance that names it
    for (const w of words) expect(showing(w).length, `"${w}"`).toBeGreaterThanOrEqual(1);
    const puffs = showing("puff his cigar");
    expect(puffs.length).toBeGreaterThanOrEqual(3);
    expect(new Set(puffs.map((r) => r.moveSha)).size, "the puffs are different moves").toBe(puffs.length);
    expect(showing("square the deck").length).toBeGreaterThanOrEqual(1);
    // the faster puff is his tell and is not one of the puffs; no hand takes the cigar in a puff
    const tell = rows.find((r) => r.name === "sal.action.his-tell.1")!;
    expect(tell.shows).toEqual([]);
    for (const r of puffs) {
      expect(r.moveSha).not.toBe(tell.moveSha);
      expect(r.cigar, `${r.name}: the cigar stays in his mouth`).toBeUndefined();
    }
    // a row shows an action of the part it belongs to: the new rows are numbers of the idle part
    for (const r of [...puffs, ...showing("square the deck")]) expect(r.id).toBe("sal.action.idle-at-the-table");
    for (const w of game) {
      const got = showing(w);
      expect(got.length, `"${w}": one row for each variant the game asks`).toBe(ACTIONS[w].variants);
      expect(new Set(got.map((r) => r.moveSha)).size, `"${w}": different moves`).toBe(got.length);
      for (const r of got) expect(r.cigar, `${r.name}: the cigar stays in his mouth`).toBeUndefined();
    }
    expect(showing("ante").map((r) => r.name)).toEqual(["sal.action.ante.1", "sal.action.ante.2", "sal.action.ante.3"]);
    expect(showing("match the keys").map((r) => r.name)).toEqual(["sal.action.match-the-keys.1"]);
  });

  it.skipIf(!there)("every row says what of his face a hand covers from the eye; the hand at the cigar stays under a quarter of it", () => {
    const rows = rowsOf();
    for (const r of rows) {
      for (const sd of ["L", "R"] as const) {
        expect(r.handCoversFaceShare![sd], `${r.name}, ${sd}`).toBeGreaterThanOrEqual(0);
        expect(r.handCoversFaceShare![sd], `${r.name}, ${sd}`).toBeLessThanOrEqual(1);
        expect(r.handOverMouthLineM![sd], `${r.name}, ${sd}`).toBeGreaterThanOrEqual(0);
        expect(r.handCoversFaceAtHeld![sd].length, `${r.name}, ${sd}: one number for each held pose`).toBe(r.held.length);
        expect(r.handOverMouthLineAtHeld![sd].length).toBe(r.held.length);
      }
    }
    // the reviewers' A1 and A6: at the take and at the return the right hand comes from under the cigar
    for (const r of rows.filter((x) => x.cigar !== undefined)) {
      r.heldNames.forEach((pose, k) => {
        if (pose !== r.cigar!.close.pose) return;
        expect(r.handCoversFaceAtHeld!.R[k], `${r.name}, held pose ${k} (${pose}): share of the face's box`).toBeLessThan(0.25);
        expect(r.handOverMouthLineAtHeld!.R[k], `${r.name}, held pose ${k} (${pose}): over the mouth line`).toBeLessThan(0.06);
      });
    }
  });
});

describe("Sal's built body: the head is drawn larger by ONE number, on the node sal_head_mount", () => {
  const have = existsSync(FILM) && existsSync(ROUGH) && existsSync(RECORD);
  /** HANDOVER.md A.6.1, MEASURED on the standing front still at 2.0 mm a pixel: the shoulder corners are 0.559 m apart. */
  const SHOULDER_CORNERS_M = 0.559;
  /** The same rule's share (head with the ears over the shoulder corners) on the head at scale 1, and on P1's copy. */
  const BEFORE = 0.393;
  const P1 = 0.479;

  it.skipIf(!have)("the node's scale in both built files is body.json headMount.scale, and the drawn head over the shoulder corners is the one rule's share", () => {
    const k = (JSON.parse(readFileSync(BODY, "utf8")) as { headMount: { scale: number } }).headMount.scale;
    expect(k, "body.json headMount.scale").toBeGreaterThan(0);
    for (const file of [FILM, ROUGH]) {
      const nodes = docOf(file).nodes ?? [];
      const mount = nodes.filter((n) => n.name === "sal_head_mount");
      expect(mount.length, `${file}: one node sal_head_mount`).toBe(1);
      const scale = mount[0].scale ?? [1, 1, 1];
      for (const v of scale) expect(v, `${file}: the scale of sal_head_mount`).toBeCloseTo(k, 6);
      // the number is in the file once: no other node carries it (the head hangs under the mount at scale 1)
      const others = nodes.filter((n) => n.name !== "sal_head_mount" && (n.scale ?? [1, 1, 1]).some((v) => Math.abs(v - k) < 1e-6 && k !== 1));
      expect(others.map((n) => n.name), `${file}: no other node has the head's number`).toEqual([]);
    }
    const rec = JSON.parse(readFileSync(RECORD, "utf8")) as { head: { width: number; scale: number }; headMount: { scale: number } };
    expect(rec.headMount.scale, "the record's headMount.scale").toBe(k);
    expect(rec.head.scale, "the record's head.scale").toBe(k);
    // the head file's own width, MEASURED without the node: the record's width is that width times the number
    const share = rec.head.width / SHOULDER_CORNERS_M;
    expect(Math.abs(share - BEFORE * k), `drawn head ${rec.head.width.toFixed(4)} m over the shoulder corners ${SHOULDER_CORNERS_M} m = ${share.toFixed(3)}; the one rule gives ${BEFORE} x ${k} = ${(BEFORE * k).toFixed(3)}; P1 ${P1}`).toBeLessThanOrEqual(0.005);
    if (k === 1.18) expect(Math.abs(share - P1), "at 1.18 the share stands nearer P1's than before").toBeLessThan(Math.abs(BEFORE - P1));
  });
});

describe("Sal's laugh: the action holds the posture, the shoulders' beat is ONE number of body.json for the scene", () => {
  // The lead's ruling of Dec 2, 2026, 3:04 PM MT (kit/14-FACES.md: "Each pulse is a small jaw, cheek and shoulder beat."):
  // the scene adds one shoulder beat for each pulse of the face; laugh 1 holds no shoulder pulse of its own.
  type Pose = { base?: string; shrug?: [number, number] };
  type Acts = { poses: Record<string, Pose>; performances: { id: string; beats: [string, number, number][] }[] };
  const acts = JSON.parse(readFileSync("pipeline/blender/sal/actions.json", "utf8")) as Acts;
  const shrugOf = (name: string): [number, number] => {
    const p = acts.poses[name];
    return p.shrug ?? (p.base ? shrugOf(p.base) : [0, 0]);
  };

  it("body.json laughBeat: a turn of the two shoulder bones, and the rise it says is that turn at the bone's length", () => {
    const body = JSON.parse(readFileSync(BODY, "utf8")) as {
      laughBeat: { shoulderTurnDegAtBeat1: number; shoulderRiseAtBeat1M: number; bones: Record<string, number> };
      arm: { shoulder: number[]; collarBoneFromX: number };
    };
    const beat = body.laughBeat;
    expect(beat.shoulderTurnDegAtBeat1, "the turn at beat 1, degrees").toBeGreaterThan(0);
    expect(Object.keys(beat.bones).sort(), "the bones that take it").toEqual(["shoulder_L", "shoulder_R"]);
    const bone = Math.hypot(body.arm.shoulder[0] - body.arm.collarBoneFromX, 0.02);        // build_body.py: the bone 'shoulder'
    const rise = bone * Math.sin((beat.shoulderTurnDegAtBeat1 * Math.PI) / 180);
    expect(Math.abs(rise - beat.shoulderRiseAtBeat1M), `the bone is ${bone.toFixed(4)} m: the rise is ${rise.toFixed(4)} m`).toBeLessThan(0.0005);
  });

  it.skipIf(!existsSync(RECORD))("both records carry `laughBeat` as a top-level key, and it is body.json's: bones, degrees at beat 1, rise, turn", () => {
    // The scene reads the beat from the built record, not from the builder's folder: the key is held to body.json here.
    const want = (JSON.parse(readFileSync(BODY, "utf8")) as { laughBeat: Record<string, unknown> }).laughBeat;
    const keys = ["shoulderTurnDegAtBeat1", "shoulderRiseAtBeat1M", "bones", "turn"];
    for (const file of [RECORD, `${DIR}/record.seated.rough.json`]) {
      expect(existsSync(file), `${file} is built`).toBe(true);
      const got = (JSON.parse(readFileSync(file, "utf8")) as { laughBeat?: Record<string, unknown> }).laughBeat;
      expect(got, `${file}: the top-level key laughBeat`).toBeDefined();
      expect(Object.keys(got!).sort(), `${file}: the key's own keys`).toEqual([...keys].sort());
      for (const k of keys) expect(got![k], `${file}: laughBeat.${k}`).toEqual(want[k]);
    }
  });

  it("every laughing row holds one shrug through all its laugh poses: no shoulder pulse of its own (the slap's lift is the arm's)", () => {
    // The lead, Dec 2, 2026, 3:25 PM MT: laugh 2, laugh 3 and the acts D2.10 and D2.38 the same way as laugh 1.
    const rows = acts.performances.filter((p) => ["sal.action.laugh", "sal.act.D2.10", "sal.act.D2.38"].includes(p.id));
    expect(rows.length, "three laughs and two acts").toBe(5);
    for (const row of rows) {
      const held = row.beats.map((b) => b[0]).filter((n) => n.startsWith("laugh_"));
      expect(held.length, `${row.id} holds laugh poses`).toBeGreaterThan(1);
      const shrugs = new Set(held.map((n) => shrugOf(n).join(",")));
      expect([...shrugs], `${row.id}: the shrug of ${[...new Set(held)].join(", ")}`).toHaveLength(1);
    }
  });
});

describe("the dealt cards name the seat they go to from Sal's own chair", () => {
  // src/core/world.ts: "Sal sits at -z, Vince at -x (the player's left), Donnie at +x (the player's right)". Sal faces
  // the player, so the man on HIS left is Donnie and the man on his right is Vince. The pose's last word says the side.
  type Leaves = Row & { cardLeaves?: { step: number; to: string; pose: string }[] };
  it.skipIf(!existsSync(RECORD))("`cardLeaves[].to`: a pose to his left names Donnie, to his right Vince, to the player You, his own Sal", () => {
    const seat: Record<string, string> = { left: "Donnie", player: "You", right: "Vince", self: "Sal" };
    const rows = (rowsOf() as Leaves[]).filter((r) => r.cardLeaves);
    expect(rows.map((r) => r.id).filter((id, i, all) => all.indexOf(id) === i).sort(), "the rows that deal").toEqual([
      "sal.action.deal",
      "sal.action.deal-the-draw",
      "sal.trial.draw.one-card-to-donnie",
      "sal.trial.draw.one-card-to-sal",
      "sal.trial.draw.one-card-to-vince",
      "sal.trial.draw.one-card-to-you",
    ]);
    expect(rows.length, "three deals, three draws and the trial's four pieces that flick one card").toBe(10);
    for (const row of rows) {
      for (const leaf of row.cardLeaves!) {
        const side = leaf.pose.split("_").pop()!;
        expect(leaf.to, `${row.id}, step ${leaf.step}, pose ${leaf.pose}`).toBe(seat[side]);
      }
    }
  });
});

describe("the draw as a chain of pieces (a TRIAL, the lead's M83, way B, way (ii)): ten rows beside the three built draws", () => {
  // The scene joins two rows with no blend: the piece before ends held in the pose the next one starts from, and the
  // next one draws no step of that pose (`leadSteps` 0). Only "take the deck up" starts from the table with lead steps.
  type Piece = Row & {
    steps: number;
    chain?: { piece: string; to?: string; startPose: string; endPose: string; leadSteps: number };
    cardLeaves?: { step: number; to: string }[];
    layerPointsThrough: number;
    tablePointsIn: number;
    throughPoints: number;
    reachShortM: number;
  };
  it.skipIf(!existsSync(RECORD))("each piece says what it is, chains pose-to-pose with no lead step after take-up, and has zero counts", () => {
    const all = rowsOf() as Piece[];
    const pieces = all.filter((r) => r.chain);
    expect(pieces.map((r) => r.id).sort()).toEqual([
      "sal.trial.draw.one-card-to-donnie",
      "sal.trial.draw.one-card-to-sal",
      "sal.trial.draw.one-card-to-vince",
      "sal.trial.draw.one-card-to-you",
      "sal.trial.draw.put-the-deck-down",
      "sal.trial.draw.sweep-donnie",
      "sal.trial.draw.sweep-sal",
      "sal.trial.draw.sweep-vince",
      "sal.trial.draw.sweep-you",
      "sal.trial.draw.take-the-deck-up",
    ]);
    for (const row of pieces) {
      expect([row.layerPointsThrough, row.tablePointsIn, row.throughPoints, row.reachShortM], `${row.id}: its counts`).toEqual([0, 0, 0, 0]);
      if (row.chain!.piece === "one card") {
        expect(row.chain!.startPose, `${row.id} starts in`).toBe("deck_hold");
        expect(row.chain!.endPose, `${row.id} ends in`).toBe("deck_hold");
        expect(row.chain!.leadSteps, `${row.id}: no step of its start pose`).toBe(0);
        expect(row.cardLeaves, `${row.id}: one card`).toHaveLength(1);
        expect(row.cardLeaves![0].to, `${row.id}: the seat`).toBe(row.chain!.to);
        expect(row.cardLeaves![0].step, `${row.id}: the card leaves inside the row`).toBeLessThan(row.steps);
      } else if (row.chain!.piece === "take the deck up") {
        expect(row.chain!.startPose).toBe("table");
        expect(row.chain!.endPose).toBe("deck_hold");
        expect(row.cardLeaves, `${row.id}: no card`).toBeUndefined();
      } else if (row.chain!.piece === "put the deck down") {
        expect(row.chain!.startPose).toBe("deck_hold");
        expect(row.chain!.endPose).toBe("table");
        expect(row.chain!.leadSteps).toBe(0);
        expect(row.cardLeaves, `${row.id}: no card`).toBeUndefined();
      } else {
        expect(row.chain!.piece).toBe("take the old cards");
        expect(row.chain!.startPose).toBe("table");
        expect(row.chain!.endPose).toBe("table");
        expect(row.chain!.leadSteps).toBe(0);
        expect(row.cardLeaves, `${row.id}: no card`).toBeUndefined();
      }
    }
    // the three built draws stay whole rows: none of them is a piece
    expect(all.filter((r) => r.id === "sal.action.deal-the-draw").every((r) => !r.chain)).toBe(true);
  });
});

describe("the pat on his head: he sinks under the hand from the first moving step, not toward it", () => {
  // The row's own words: "he sinks under the hand at once". The record states where the head's mount stands at each
  // step against step 0 (mm down, mm forward). Until the sink is held it never stands higher or further back than at
  // step 0, it never comes up again by more than the ease's own overshoot, and it stays within 2 mm fore and aft.
  type Sink = Row & { held: number[]; mountDownForwardMm?: [number, number][] };
  it.skipIf(!existsSync(RECORD))("`sal.answer.hands.head.sal`: the mount goes down, never up or back first", () => {
    const row = rowsOf().find((r) => r.id === "sal.answer.hands.head.sal") as Sink | undefined;
    expect(row, "the row is built").toBeDefined();
    const at = row!.mountDownForwardMm;
    expect(at, "the record states the mount at each step").toBeDefined();
    const sunk = row!.held[1];
    expect(at![sunk][0], "mm down at the held sink").toBeGreaterThan(10);
    let moved = false;
    for (let i = 1; i <= sunk; i++) {
      const [down, forward] = at![i];
      expect(down, `step ${i}: never higher than at step 0`).toBeGreaterThanOrEqual(0);
      expect(Math.abs(forward), `step ${i}: mm fore or aft`).toBeLessThan(2);
      if (down > 0) moved = true;
      if (moved) expect(down, `step ${i}: down once it has begun`).toBeGreaterThan(0);
    }
  });
});

describe("the record is the same from the same source: it holds no time of the build", () => {
  // MEASURED Dec 2, 2026, 6:37 PM MT: two builds of one commit gave two records that differed in ONE key, `seconds`
  // (the build's own wall time, 270.5 and 254.7). The scene pins the record's sha256, so the key is out of the file;
  // the build prints its time and keeps it nowhere. `make_body.sh` writes both builds' record sha256 into same.json.
  it.skipIf(!existsSync(RECORD))("neither record has the top-level key `seconds`; same.json, when it names the records, names one sha256", () => {
    for (const file of [RECORD, `${DIR}/record.seated.rough.json`]) {
      if (!existsSync(file)) continue;
      const record = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
      expect(Object.keys(record), file).not.toContain("seconds");
    }
    const same = `${DIR}/same.json`;
    if (existsSync(same)) {
      const s = JSON.parse(readFileSync(same, "utf8")) as Record<string, string>;
      expect(s.second, "the film file built twice").toBe(s.first);
      if (s.recordFirst !== undefined) expect(s.recordSecond, "the film record built twice").toBe(s.recordFirst);
    }
  });
});
