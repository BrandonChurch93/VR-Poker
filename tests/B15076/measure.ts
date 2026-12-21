import assert from "node:assert/strict";
import { Vector3 } from "three";
import { config } from "../../src/core/config";
import type { Thing, World } from "../../src/core/world";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { BAR_MM, seatThree } from "../../src/scenes/men/nightwrists.tool";

export async function measure(man: "Vince" | "Donnie") {
  async function load(tier: "rough" | "film") {
    const rig = await seatThree(tier, false);
    const body = rig.men[man], finger = body.root.getObjectByName("index_3_R")!, wrist = rig.bones[man].R;
    return { rig, tier, body, finger, wrist, previous: null as Vector3 | null, worst: 0, contacts: [] as unknown[][] };
  }
  const rigs = [await load("rough"), await load("film")];
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const records: unknown[] = [];
  let earliest = Infinity;
  function sample(w: World, packet: Thing[]) {
    const t = w.tick, s = w.men[man], h = s.handback;
    const pose = linePoseAt(w, man, t, k);
    if (t % k === 0) records.push([t,s.action,s.nextBusinessAt,s.lineId,s.lookAt,h?.id,h?.share,pose?.id]);
    for (const r of rigs) {
      r.body.drawAt(w,t);
      const at = r.wrist.getWorldPosition(new Vector3());
      if (r.previous) r.worst = Math.max(r.worst, 1000 * at.distanceTo(r.previous));
      r.previous = at;
      for (const card of packet) if (card.data.passK !== undefined && card.data.passK === card.data.homeK) {
        earliest = Math.min(t, earliest);
        const gap = (p: number[]) => 1000 * new Vector3(...p).distanceTo(new Vector3(...card.p));
        const mm = gap(r.finger.getWorldPosition(new Vector3()).toArray());
        r.contacts.push([t,card.id,mm,gap(s.handR!),gap(s.lookPoint),pose?.id,pose?.R.share,s.lookAt,h?.id]);
      }
    }
  }
  function finish(packet: Thing[]) {
    for (const r of rigs) r.rig.leave();
    console.log(JSON.stringify({ man, records, tiers: rigs.map(({tier,worst,contacts}) => ({tier,worst,contacts})) }));
    for (const { contacts, worst } of rigs) {
      assert.deepEqual(contacts.map(c => c[1]).sort(),packet.map(o => o.id).sort());
      assert(new Set(contacts.map(c => c[0])).size === packet.length && Number.isFinite(earliest));
      for (const c of contacts) {
        assert(Number(c[2]) < 15 && Number(c[3]) < 1 && Number(c[4]) < 1);
        assert(c[5] === "handback" && c[6] === 1 && c[7] === c[8] && c[7] === c[1]);
      }
      assert(worst <= BAR_MM);
    }
  }
  return { sample, finish };
}
