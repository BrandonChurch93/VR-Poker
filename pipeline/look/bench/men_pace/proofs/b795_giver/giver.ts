// B795 (1): the giver of Vince and Donnie measured on nights of the page (the sound's list read first), with
// the measure the test uses (tests/men.reach.helpers.ts).
// usage: npx tsx pipeline/look/bench/men_pace/proofs/b795_giver/giver.ts <out stem> <rough|film> <preset> <whole|ticks> <seed...>
// Writes <out stem>.tsv (a row a stack) and <out stem>.txt (the sums).
import { writeFileSync } from "node:fs";
import { MEN, TSV_HEAD, measureNight, seatMen, sumOf, tsvOf, type NightMeasure, type Tier } from "../../../../../../tests/men.reach.helpers";
const [stem, tier, preset, len, ...seeds] = process.argv.slice(2);
const seated = await seatMen(tier as Tier);
const said: string[] = [`tier ${tier}, preset ${preset}, ${len === "whole" ? "to the night's end" : `${len} ticks`}, seeds ${seeds.join(", ")}; the sound's list read before each night`];
for (const who of MEN) for (const c of seated.reach[who].clips) said.push(`${c}: ${seated.reach[who].grabsOf(c).map((g) => `pads ${g.fingers.join(" + ")}, turn ${((g.yaw * 180) / Math.PI).toFixed(0)} deg, each ${(g.missM * 1000).toFixed(1)} mm off its pile's spot, lowest point ${(g.underM * 1000).toFixed(1)} mm under the grip`).join(" ; ")}`);
const nights: NightMeasure[] = [];
for (const seed of seeds.map(Number)) {
  const n = await measureNight(seated, preset!, seed, len === "whole" ? undefined : Number(len));
  nights.push(n);
  said.push(`seed ${seed}: ${n.over ? "over" : "not over"} at tick ${n.endTick}; stacks ${n.rows.length}; no steps by the table's count ${JSON.stringify(n.noSteps)}`);
}
for (const who of MEN) said.push(...sumOf(who, nights).lines);
const inHand = nights.flatMap((n) => n.piercesInHand);
const other = nights.flatMap((n) => n.piercesElse);
said.push(`pierces (the elbow's or the wrist's joint under the felt's top inside the rail) while the hand has a stack: ${inHand.length} of ${nights.reduce((a, n) => a + n.inHand, 0)} drawings; at other times of a push clip: ${other.length} of ${nights.reduce((a, n) => a + n.drawings - n.inHand, 0)}`);
for (const p of [...inHand, ...other]) said.push(`  ${p}`);
for (const who of MEN) said.push(`${who}: drawings with a pad's point under the felt while the hand has a stack ${nights.reduce((a, n) => a + n.padsUnder[who], 0)} (deepest ${(Math.max(...nights.map((n) => n.padsUnderMostM[who])) * 1000).toFixed(1)} mm); the wrist's longest step in a tick through push clips ${(Math.max(...nights.map((n) => n.wristStepMostM[who])) * 1000).toFixed(1)} mm (${nights.reduce((a, n) => (n.wristStepMostM[who] > a.wristStepMostM[who] ? n : a)).wristStepMostAt[who]})`);
writeFileSync(`${stem}.tsv`, [TSV_HEAD, ...nights.flatMap((n) => n.rows.map(tsvOf))].join("\n") + "\n");
writeFileSync(`${stem}.txt`, said.join("\n") + "\n");
console.log(said.join("\n"));
seated.leave();
