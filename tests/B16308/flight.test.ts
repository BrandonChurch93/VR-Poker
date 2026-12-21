import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { beforeAll, expect, it } from "vitest";
import { config } from "../../src/core/config";
import type { SoundEvent, Vec3, World } from "../../src/core/world";
import { makeWorldTake, worldAt, type WorldTake } from "../../src/capture/worldtake";
import { presetOfGag, SHOP_GAGS } from "../../src/shop/gags";
import { rocketPoseAt, shopRocketOf, type ShopRocket } from "../../src/shop/rocket";
import { createSound } from "../../src/sound/index";
import { TUNING } from "../../src/sound/tuning";
import { FakeAudio, FakeBuffer, FakePanner, fakeSite, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
// @ts-expect-error JavaScript command
import { mixTake, soundLogOf, sourceTrackOf } from "../../tools/mix.mjs";

const gag = "use.bottle_rocket.launch", hz = config.clock.tickHz;
const ids = ["rocket.launch","rocket.skitter"];
let take: WorldTake, launch: number, flight: ShopRocket, rows: SoundEvent[];
beforeAll(async () => {
  await readTheList();
  take = makeWorldTake({preset:presetOfGag(gag), ticks:SHOP_GAGS[gag].seconds*hz});
  rows = take.sound.filter(r=>ids.includes(r.id));
  expect(rows.map(r=>r.id)).toEqual(ids);
  launch = rows[0].tick - take.startTick;
  flight = shopRocketOf(worldAt(take,launch+1))!;
  expect(flight.since).toBe(rows[0].tick);
  expect(flight.until-flight.since).toBe(180);
  expect(launch+180).toBeLessThanOrEqual(take.ticks);
  for (const row of rows) expect(row).toMatchObject({at:flight.from.p,tick:flight.since,kind:"sound",
    action:"play",key:null,loop:false,source:"bottle_rocket"});
  console.info(JSON.stringify({anchor:take.startTick,flight,rows}));
});

// Live player, instrumented Web Audio, real shipped granule lengths. No PCM or listening claim here.
async function ear() {
  const manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  const items = Object.fromEntries(ids.map(id => [id, manifest.items[id]]));
  const files: Record<string, string | ArrayBuffer> = {
    "audio/manifest.json": JSON.stringify({ ...manifest, items }),
  };
  for (const stem of [manifest.sets.first.probe, ...ids.map(id => items[id].pieces[0].file)]) {
    const path = "audio/opus/" + stem + ".ogg";
    files[path] = Uint8Array.from(readFileSync("public/" + path)).buffer;
  }
  const audio = new FakeAudio();
  const sound = createSound({
    makeAudio: () => audio,
    fetchBytes: fakeSite(files).fetchBytes,
    async decode(bytes) {
      const file = Buffer.from(bytes);
      const head = file.indexOf("OpusHead"), last = file.lastIndexOf("OggS");
      if (head < 0 || last <= head) throw new Error("expected shipped Opus");
      const samples = Number(file.readBigUInt64LE(last + 6)) - file.readUInt16LE(head + 10);
      return new FakeBuffer(file[head + 9], samples, 48000, "opus");
    },
  });
  expect((await sound.prepare()).set).toBe("first");
  const { loader, player } = sound.parts();
  await loader!.idle();
  loader!.want(ids);
  await Promise.all(ids.map(id => loader!.demand(id)));
  await loader!.idle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const sources = (id: string) => audio.starts.filter(s => s.buffer === loader!.buffer(id, 0));
  const pan = (id:string) => {
    expect(sources(id)).toHaveLength(1);
    const found = audio.made.find(p=>p instanceof FakePanner && sources(id)[0].reaches(p)) as FakePanner;
    expect(found.panningModel).toBe("HRTF");
    return found;
  };
  // Keep a single growing-log identity like the live engine. Preserve the absolute
  // ticks and simulate a player's first read in mid-flight for the seek case.
  const events = rows.slice();
  let last = 0;
  const sync = (offset:number, world = frame(offset)) => {
    if (last) audio.advance((offset-last)/hz);
    last = offset;
    player!.sync({...world, mode:"live", sound:{events}});
  };
  return {pan,sync,stats:player!.stats};
}

const frame = (offset:number) => worldAt(take,launch+offset);
const point = (offset:number) => rocketPoseAt(flight,flight.since+offset).p;
const distance = (p:Vec3,q:Vec3) => Math.hypot(...p.map((v,i)=>v-q[i]));
const altered = (w:World, rocket:unknown) => ({...w,shop:{...w.shop,rocket}});
const hash = (m:{left:Float32Array;right:Float32Array}) => createHash("sha256").update(m.left).update(m.right).digest("hex");

it("follows both one-shots to landing without reviving skipped one-shots on a late first read",async () => {
  const live = await ear();
  live.sync(1);
  const pans = ids.map(live.pan);
  for (const p of pans)
    expect([p.positionX,p.positionY,p.positionZ].map(c=>c.calls.find(x=>x.kind==="set")?.value)).toEqual(flight.from.p);
  const errors = [0,0];
  for (let t=1;t<=180;t++) {
    if (t>1) live.sync(t);
    pans.forEach((p,i)=>errors[i]=Math.max(errors[i],distance(p.at,point(t))));
    if ([1,24,107,179,180].includes(t)) console.info(JSON.stringify({t,drawn:point(t),live:pans.map(p=>p.at)}));
  }
  const catchUp = await ear();
  expect(7/hz).toBeLessThan(TUNING.lateSeconds);
  catchUp.sync(8);
  const caught = ids.map(id=>catchUp.pan(id));
  expect(catchUp.stats().started).toBe(2);
  expect(caught.map(p=>p.at)).toEqual([point(8),point(8)]);
  catchUp.sync(24);
  expect(caught.map(p=>p.at)).toEqual([point(24),point(24)]);
  const seek = await ear();
  seek.sync(107);
  // Late live one-shots are skipped, not sought like an offline excerpt.
  const skipped = seek.stats().lateRows.map(r=>[r.id,r.why]);
  console.info(JSON.stringify({errors,skipped}));
  expect.soft(errors).toEqual([0,0]);
  expect(seek.stats().started).toBe(0);
  expect(skipped).toEqual(ids.map(id=>[id,"came too late"]));
});

// Isolate only the two original sound rows, retaining the take's local keys,
// absolute shop payloads and first visible state when the excerpt starts late.
function clip(offset:number) {
  const edge = launch+offset;
  const slice = (key:"things"|"hands"|"shop") => [[0,worldAt(take,edge)[key]],
    ...take.slices[key].filter(([k])=>k>edge).map(([k,v])=>[k-edge,v])];
  return {format:take.format,startTick:take.startTick+edge,ticks:take.ticks-edge,clock:take.clock,sound:rows,
    slices:{things:slice("things"),hands:slice("hands"),shop:slice("shop")}};
}

it("renders moving shipped PCM, preserving the onset, pre-roll, skip and spent endpoint",() => {
  const t = clip(0);
  const mix = (x:object) => mixTake(x,config,{shipped:true,reverb:false});
  const m = mix(t), moving = hash(m), still = hash(mix({...t,slices:{...t.slices,shop:[]}}));
  expect(m.played).toHaveLength(2);
  for (const r of rows) expect(m.used["sound|"+r.id+"|"+r.take].road).toBe("shipped");
  expect(hash(mix(t))).toBe(moving);
  const errors:number[] = [];
  for (const offset of [0,70]) {
    const cut = clip(offset);
    for (const row of soundLogOf(cut)) {
      expect(row.tick).toBe(-offset || 0);
      const track = sourceTrackOf(cut)(row);
      let max = 0;
      for (const i of [offset,offset+1,107,179,180,184]) {
        const at = track?.at(i-offset,null) ?? row.at;
        max = Math.max(max,distance(at,point(i)));
      }
      errors.push(max);
    }
  }
  console.info(JSON.stringify({moving,still,errors}));
  expect.soft(errors).toEqual([0,0,0,0]);
  expect.soft(moving).not.toBe(still);
});

it("never retargets a replacement or borrows a later flight after an absent edge",async () => {
  const t = clip(0), [row] = soundLogOf(t), make = sourceTrackOf(t);
  for (const patch of [{tick:-1},{key:"new"},{id:"rocket.other"},{source:"seat:You"},{at:null},
    {at:[1,2,3]},{kind:"line"},{action:"set"},{loop:true}]) expect(make({...row,...patch})).toBeNull();
  const base = frame(1), old = frame(0);
  const withShop = (shop:unknown) => sourceTrackOf({...t,slices:{...t.slices,shop}})(row);
  for (const bad of [null,{...flight,since:flight.since+1},{...flight,until:flight.since-1},
    {...flight,until:flight.until+1},{...flight,thing:"bought.9000"},{...flight,from:{p:flight.from.p,q:[0,0,0,0]}},
    {...flight,from:{p:[0,NaN,0],q:flight.from.q}}])
    expect(withShop([[0,old.shop],[1,altered(base,bad).shop],[2,base.shop]])).toBeNull();
  for (const bad of [undefined,[],[[1,base.shop],[0,old.shop]],[[0,old.shop],null]])
    expect(withShop(bad)).toBeNull();
  const other = altered(base,{...flight,thing:"bought.9000"});
  const track = withShop([[0,old.shop],[1,base.shop],[20,other.shop],[21,base.shop]]);
  expect.soft(track?.at(107,null) ?? row.at).toEqual(point(19));
  const live = await ear();
  live.sync(1);
  live.sync(19);
  live.sync(20,other);
  live.sync(107);
  for (const id of ids) expect.soft(live.pan(id).at).toEqual(point(19));
  const absent = await ear();
  absent.sync(1,altered(base,null));
  absent.sync(107);
  for (const id of ids) expect(absent.pan(id).at).toEqual(row.at);
});
