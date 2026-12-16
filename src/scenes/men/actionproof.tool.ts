// Evidence for a change to the parts register. Build time only. A lookup in
// playedFor is not a playback, and a test that was filtered out is not a pass.
import { createHash } from "node:crypto";
import { basename } from "node:path";
import { routes } from "./responsecases.tool";
import type { NightProof } from "./nightproof.tool";

function insist(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error("Part proof: " + message);
}
const object = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const key = (file: string, title: string, suite: string) => JSON.stringify([file, title, suite]);
export type Passed = (file: string, title: string, suite?: string) => void;

export function passedCases(reports: unknown[]): Passed {
  const seen = new Set<string>(), passed = new Set<string>();
  for (const report of reports) {
    insist(object(report) && report.success === true && report.numFailedTests === 0 &&
      report.numFailedTestSuites === 0 && Array.isArray(report.testResults), "missing or unsuccessful test report");
    let total = 0, count = 0;
    for (const file of report.testResults) {
      insist(object(file) && file.status === "passed" && typeof file.name === "string" &&
        /(?:^|\/)tests\/[^/]+\.test\.ts$/.test(file.name) && Array.isArray(file.assertionResults), "invalid test file");
      const name = basename(file.name, ".test.ts");
      for (const test of file.assertionResults) {
        total++;
        insist(object(test) && typeof test.title === "string" && test.title.length &&
          Array.isArray(test.ancestorTitles) && test.ancestorTitles.every(s => typeof s === "string") &&
          test.fullName === [...test.ancestorTitles, test.title].join(" "), name + ": malformed test");
        if (test.status === "skipped" || test.status === "todo" || test.status === "pending") continue;
        insist(test.status === "passed" && Array.isArray(test.failureMessages) && !test.failureMessages.length &&
          typeof test.duration === "number" && Number.isFinite(test.duration) && test.duration >= 0, name + ": no clean pass");
        const exact = key(name, test.title, test.ancestorTitles.join(" "));
        insist(!seen.has(exact), "duplicate " + exact);
        seen.add(exact);
        passed.add(exact);
        count++;
      }
    }
    insist(count && count === report.numPassedTests && total === report.numTotalTests, "inconsistent test counts");
  }
  return (file, title, suite) => {
    if (suite !== undefined) {
      insist(passed.has(key(file, title, suite)), "missing pass " + key(file, title, suite));
    } else {
      const candidates = [...passed].filter(k => k.startsWith(JSON.stringify([file, title]).slice(0, -1) + ","));
      insist(candidates.length === 1, "missing or ambiguous pass " + file + ": " + title);
    }
  };
}

export const tiers = ["rough", "film"] as const;
const responses = "men.57-runtime";
const body = "src/scenes/men/";
const sal = "src/scenes/sal/built/";
export interface Evidence { part: string; note: string; files: string[]; clips: string[] }
export function responseProofs(passed: Passed): Map<string, Evidence> {
  const out = new Map<string, Evidence>();
  const both = (title: string) => {
    for (const tier of tiers) passed(responses, title, "Two acts and 55 answers at the table (" + tier + ")");
  };
  insist(Object.keys(routes).length === 57 && Object.keys(routes).filter(k => k.includes(".answer.")).length === 55,
    "the frozen set is not 57 parts");
  both("keeps all 57 IDs even after the parts register changes");
  for (const [part, id] of Object.entries(routes)) {
    const files = [body + "physicals.ts", body + "gesture.ts", body + "lineplay.ts"];
    const clips: string[] = [];
    let move: string;
    if (part === "vince.act.A12.04") {
      both("vince.act.A12.04 comes from the first real top up, with the money carried out of his jacket");
      clips.push("vince.action.top-up-his-money.1");
      files.push(body + "jacketreach.ts", "src/scenes/table/onmove.ts");
      move = "First top-up in play: the stacks ride out of his jacket with the line.";
    } else if (part.includes(".hands.peanut.")) {
      if (id === "C6.10") {
        both("B8615 three real peanut releases into Vince prove 3rd catch/eat C6.10 at the body/played level");
        move = "Three table releases: only the third is caught and eaten, with one crunch.";
      } else {
        insist(id === "C6.11", "unknown peanut response");
        both("B8615 real peanut release into Donnie proves C6.11 body/played return throw to the felt");
        move = "A released peanut reaches Donnie and returns to the felt.";
      }
      files.push("src/scenes/table/peanut.ts");
    } else {
      const answer = part === "vince.act.H1.14" ? "vince.answer.hands.hair.vince" : part;
      insist(answer.includes(".answer.") && routes[answer] === id, "no corresponding answer for " + part);
      both(answer + " -> " + id);
      if (["G4.09", "G4.23", "H1.02", "H1.11"].includes(id)) {
        move = "Scripted restraint: Vince holds still through the spoken response and does not start a gesture.";
        files.push("src/scenes/vince/still.ts");
      } else if (id === "H1.06") {
        move = "Timed duck and recovery."; files.push(body + "dip.ts");
      } else if (["G4.03", "G5.06", "H1.08"].includes(id)) {
        move = "Timed gaze with its target sequence, not a hand movement.";
      } else if (id === "H1.14") {
        move = "The hair stroke and spoken act share one cue; his eyes stay on the cards.";
      } else if (part.includes(".hands.cash.")) {
        both(part.startsWith("vince.") ? "Vince also catches money after his own ante" :
          "Donnie also catches money thrown during the later opening");
        move = "Thrown stack, one spend and left index on top, including a later throw.";
        files.push(body + "cashhold.ts", "src/scenes/table/cashkept.ts");
      } else {
        move = "Timed procedural reaction, peak pose and return.";
        files.push(body + "contactbeats.ts");
      }
    }
    out.set(part, { part, files, clips, note: "MEASURED " + id + ", tests/men.57-runtime.test.ts, rough and film. " + move +
      " Tests the response to a game event, not every way a visitor can cause it. No separate GLB act assumed." });
  }
  return out;
}

export function ticksFor(proof: NightProof, clips: string[]): string {
  return clips.map(clip => {
    const counts = proof.drawn.Sal[clip];
    insist(counts?.some(c => c > 0), "no playback of " + clip);
    return clip + " [" + counts.join(", ") + "]";
  }).join("; ");
}

export function salProofs(passed: Passed, proof: NightProof): Map<string, Evidence> {
  const out = new Map<string, Evidence>();
  const add = (id: string, clips: string[], note: string, files: string[] = []) =>
    out.set("sal." + id, { part: "sal." + id, clips, note: "MEASURED " + note, files: [sal + "played.ts", sal + "seconds.json", ...files] });
  const night = (action: string, n: number, test: string) => {
    const clips = Array.from({ length: n }, (_, i) => "sal.action." + action + "." + (i + 1));
    const note = "Rough draws in drawnnight.rows.json order: " + ticksFor(proof, clips) + ". " + test;
    add("action." + action, clips, note);
    return { clips, note };
  };
  passed("men.salante", "in a night: hands 1, 2 and 3 are called the three ways, each drawn step by step to its end or to a start of his, and the game waits its own 6 steps");
  night("call-the-ante", 3, "men.salante: three different calls in three hands.");
  for (const tier of tiers) passed("men.drawseats", tier + ": every replacement comes off the correct hand for its seat, once, and none for a pat");
  night("deal-the-draw", 3, "men.drawseats: each replacement once from the correct hand, both tiers.");
  passed("men.salshowplays", "on every tick of the action his body is in the file's performance: steps 0 to 13, then 23 to 26, each for a step's ticks");
  passed("men.storyshow", "the game shows his two pair, and he says A9.13 once, after the showing");
  passed("men.storyshow", "laying them down: his five cards are the game's five, face up, flat on the felt in his row inside his action and inside the line, and they lie there to the line's end");
  const show = night("show-his-cards", 1, "men.salshowplays and men.storyshow: A9.13 lays his actual five face up.");
  add("act.A9.13", show.clips, show.note + " The showing is the act, not a second laydown at the line.");
  passed("men.salacts", "each thing done begins one answer of both hands to his head, played whole; the line comes later and starts nothing");
  passed("men.salacts", "the grab begins one answer: his head goes back from the player with the cigar in his teeth on every tick; the line comes later and starts nothing");
  passed("men.salacts", "C9.03: one lean in, without breaking a payment or holding the ante");
  passed("men.salacts", "H1.04: one lean back, without breaking a payment or holding the ante");
  for (const [id, cue] of [
    ["act.G5.13", "use.tonic.grow.sal"], ["act.H1.15", "hands.hair.sal"], ["act.H1.16", "hands.grab.cigar.sal"],
    ["answer.use.lighter.flame.sal", "use.lighter.flame.sal"], ["answer.hands.fist.sal", "hands.fist.sal"],
  ]) add(id, ["sal.answer." + cue + ".1"], "men.salacts, rough: one answer to " + cue + ", not repeated at the line.");
  for (const tier of tiers) {
    passed("men.salcash", "DRAWN, " + tier + ": his right index is on the stack's top while the pose's share is whole, the performance is in the order drawn, and a step drawn again from another is the same");
    passed("men.salfine", tier + ": he begins one take when he is free, his palm is on the stack on the tick it changes hands, it rides his hand to his pile, and he is seated again");
  }
  add("answer.hands.cash.sal", ["sal.answer.hands.cash.sal.1"], "men.salcash: the index meets the thrown stack on rough and film.", [body + "cashplay.ts"]);
  passed("men.salacts", "each fine the game charges is taken once by his own hand out of the player's pile: one charge, one take, one sound, one line; no second take and no performance of the act's");
  for (const id of ["act.H2.02", "act.H2.03", "answer.temper.sal.3"])
    add(id, [], "men.salacts: two fines in order, one real transfer per fine. men.salfine: palm at transfer and carry on both tiers. Procedural take, not the old short-reach clip.",
      [sal + "fine.ts", sal + "finerig.ts"]);
  return out;
}

/** These two moves are drawn by the live hands and table, not by the separate clips
 * in the body file. Each has its own complete set of positive and negative cases. */
export function liveSalProof(part: string, passed: Passed): Evidence {
  const requireCases = (file: string, suite: string, titles: string[]) => {
    for (const title of titles) passed(file, title, suite);
  };
  const table = "src/scenes/table/";
  if (part === "sal.action.swap-cards") {
    for (const tier of tiers) {
      requireCases("men.salswap", `Sal's own exchange on ${tier}: the cards he gives up, as drawn (B8546, B8682, B8698)`, [
        ...[2, 1987].map(seed => `seed ${seed}: each card he gives up is in his left hand until its let go, then goes to the pile inside the house bars`),
        "seed 2: with the switch on and off the game, his actions, the cards he keeps and his fresh cards are the same on every tick; off, nothing waits",
        "seed 2: a night drawn only on some ticks draws them as the night drawn on every tick",
        "seed 2: his action cut before a let go: what is left in his hand is let go on that tick",
      ]);
    }
    requireCases("table.handsteps", "a card that goes alone with a way from a man's hand still on it (HandMove.ride)", [
      "night.first, seed 2, givers with no answer at the three seats: no card as drawn but a dealt one steps over 60 mm in a tick; some go alone with a way from the hand on them",
      "the same night with Sal's exchange switched off (as it was): all nine go alone, written late, with a way from the hand on them; none is let go from his fan",
    ]);
    requireCases("table.handsteps", "the names a scene registers against (handsteps.ts)", [
      "an action cut on the let-go tick itself is no cut before the let go: its slide is its own, and after a late let go it goes by the late road; a tick sooner the least stands",
    ]);
    return {
      part, clips: [],
      files: ["src/scenes/sal/swap.ts", table + "salswap.ts", table + "cards.ts", table + "index.ts", table + "draw.ts", table + "onmove.ts"],
      note: 'MEASURED tests/men.salswap.test.ts, rough and film, seeds 2 and 1987: on "dealer draws" his left hand carries and releases the discards. Seed 2 also checks switch off, sparse draws and cuts. ' +
        "tests/table.handsteps.test.ts: seed 2, four first-tick releases and five late stamps; off, all nine late. The reader also checks a cut on the let-go tick. Live exchange, not the separate swap clip.",
    };
  }
  if (part === "sal.act.B5.01") {
    requireCases("men.storyphysical", "B5.01 (Sal, B5.m01): the player pushes more than the round allows", [
      "the game: the move is the round's amount, the rest is named slid back on the move itself; no stacks_returned and no refusal follows",
      "the money is kept: on the table the player has what the game says he has, the pot what the game says is in it, and none is made or lost",
      "the stacks: the three he pushed too many go back from where they lie to his pile, under the dealer's name, from the move's tick; none of the pot's goes",
      "the roll: its change is in his pile by the dealer's breaking it; nothing is slid back a second time",
      'Sal: with no roll to break, his action "slide stacks back" to the player begins on his body\'s next step after the move, while the stacks are on their way',
      "the talk: before the draw Sal says B5.01 once after the move",
      "after the draw, where the hands push a roll worth more than the extra and the game breaks none: the roll goes back whole to its place, Sal's hand goes with it, and the money is the game's count",
      "the control: a move of the player's that pushes no more than the round takes sends nothing back and starts no slide of Sal's",
    ]);
    requireCases("men.storyphysical", "B5.01, the event through his hand: the game's move, his action, his hand on the stacks, the stacks in the player's money",
      ["1, rough", "2, rough", "1, film"].map(run => `seed ${run}: each of the three stacks stands, rides his right hand and moves in it, goes alone and rests his`));
    requireCases("men.salslideback", "the plan of Sal's hand for the extra, from the stamps alone (B5.01)", [
      "it is read only where the action's args name the extra, and it runs out",
      "the share goes in, stays whole from the touch to the end of the follow, and goes out; an action of the game after the let go takes the arm",
      "an autoplay night of seed 1 has no such plan on any tick",
    ]);
    requireCases("men.salslideback", "Sal's right hand is on the extra the player pushed too many, as drawn (B5.01, seed 1, by the hands' own push)",
      tiers.map(tier => `${tier}: the hold reaches the stacks by the table's touch, stays on them to its let go, his other arm rests, and the ticks of the game and of the table's move are as they were`));
    return {
      part, clips: [],
      files: [sal + "slideback.ts", sal + "handsteps.ts", sal + "man.ts", "src/scenes/sal/puppet/respond.ts", table + "onmove.ts", table + "money.ts"],
      note: 'MEASURED tests/men.storyphysical.test.ts: the overbet starts "slide stacks back"; three stacks ride his right hand back to the player (rough seeds 1 and 2, film seed 1). ' +
        "Game checks: stacks (seeds 1, 2, 4), rolls (5, 3), after the draw (1), money, the line and no-extra control. tests/men.salslideback.test.ts: plan and release, seed 1 autoplay negative, seed 1 hand contact on rough and film. No second reach or separate B5.01 clip at the line.",
    };
  }
  throw new Error("Part proof: unsupported live part " + part);
}

export const vinceVoices = ["F1.24", "F1.26"] as const;
export function voiceProof(id: typeof vinceVoices[number], passed: Passed, read: (file: string) => Buffer): Evidence {
  const suite = "a whole night with the wordless sounds and without";
  if (id === "F1.24") {
    passed("faces.wordless", "F1.24 on a real path (seed 5): the player's first all in, the men answer, the showdown waits on his cards, and Vince's huh is heard whole in that quiet; the same talk with and without", suite);
  } else {
    insist(id === "F1.26", "unknown wordless performance");
    passed("faces.wordless", "F1.26 on a real path: the player wins with less than a pair, everyone folded, and shows; a pair shown names no row", suite);
    passed("faces.wordless", "F1.26 heard on a real path (seed 34): the second shown bluff of the night, the men's answer said at the first, and Vince's scoff is heard whole; all three shown, a story covers the second and the scoff comes after the third; the same talk with and without", suite);
  }
  const face = "public/faces/" + id + ".json", audio = "public/audio/opus/voice/" + id;
  const raw = read(face), bytes = read(audio + ".json"), sound = read(audio + ".ogg");
  const f = JSON.parse(raw.toString()), meta = JSON.parse(bytes.toString());
  const idx = JSON.parse(read("public/faces/index.json").toString()).rows?.[id];
  const item = JSON.parse(read("public/audio/manifest.json").toString()).items?.[id];
  const sha = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  insist(f.id === id && f.man === "Vince" && f.kind === "sound" && f.silent === false &&
    f.timing?.file === audio + ".json" && f.timing.sha === sha && Number.isInteger(f.frames) && f.frames > 1 &&
    idx?.man === f.man && idx.silent === false && idx.bytes === raw.length && idx.seconds === f.seconds, id + " face or timing");
  insist(meta.id === id && meta.speaker === f.man && meta.kind === "sound" && meta.seconds === f.seconds &&
    f.seconds > 0 && item?.pieces?.length === 1 && item.pieces[0].file === "voice/" + id && item.pieces[0].id === id &&
    item.pieces[0].seconds === f.seconds && item.timing?.passed === true && item.timing.sound.to > item.timing.sound.from &&
    sound.toString("ascii", 0, 4) === "OggS" && sound.includes("OpusHead") && sound.length > 256, id + " voice");
  const jaw = Buffer.from(f.curves.jawOpen, "base64");
  insist(jaw.length === f.frames && new Set(jaw).size > 1, id + " has no moving jaw");
  return { part: "vince.performance." + id, clips: [], files: [face, audio + ".json", audio + ".ogg", "src/faces/wordless.ts", "src/faces/store.ts"],
    note: "MEASURED tests/faces.wordless.test.ts: " + (id === "F1.24" ? "first all-in, seed 5" : "shown bluff, seed 34 and negative path") +
      ". Paired voice metadata " + sha + ", moving jaw in a " + f.frames + "-frame face. No change to the spoken lines." };
}
