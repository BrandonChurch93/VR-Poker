// Run with tsx and two isolated sparse roots as argv[2], argv[3].
// Synthetic post-payment state only. No engine tick, replay, mixer or audio device.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const sha = bytes => createHash("sha256").update(bytes).digest("hex");
async function load(dir, expected) {
  const root = resolve(dir);
  assert.equal(sha(readFileSync(resolve(root, "src/sound/system.ts"))), expected);
  const get = file => import(pathToFileURL(resolve(root, "src", file + ".ts")).href);
  const list = await get("sound/testing/listread");
  const status = await list.readTheList({root});
  console.log(expected, status.said);
  const api = {status};
  for (const file of ["core/world", "core/config", "core/random", "sound/system",
    "sound/places", "sound/log", "scenes/table/things", "scenes/table/moneydrop"]) {
    Object.assign(api, await get(file));
  }
  const manifest = JSON.parse(readFileSync(resolve(root, "public/audio/manifest.json"), "utf8"));
  for (const id of ["money.push", "money.drop"]) {
    const pieces = manifest.items[id].pieces;
    assert.equal(pieces.length, 4);
    assert.deepEqual([...api.rankedOf(id)].sort(), [0,1,2,3]);
  }
  return api;
}
const V = await load(process.argv[2], "c69181051ebf7bdacd3e29fc512e4debe397b0006c25b08ede74974b8087e8a7");
const C = await load(process.argv[3], "152279b0353818b9b9b0ad9f70178c54fc631aab77c33d91c71212143ab723a9");
assert.deepEqual(C.status, V.status);
const tick = 731, seed = 16074, y = V.config.seat.tableHeightM + .003;
// Two columns, spaced vertically by a stack's thickness. Old pot contents do not count.
const points = [[-.045,y,.06],[.1,y,.06],[-.045,y+.006,.06],[.1,y+.006,.06]];
const landing = [-.27,y,.31];
const mutations = {
  ante: () => {}, raise: () => {},
  autoplay: ({h}) => h.autoplay = true,
  shortcutReceipt: ({r}) => r.shortcutPaymentTick = tick,
  shortcutPress: ({i}) => i.presses.push("shortcut:raise"),
  movePress: ({i}) => i.presses.push("move:raise"),
  roll: ({p,r,h,e}) => {
    p[0].kind = "roll";
    e.stacks = h.moves[0].stacks = r.toldStacks = 5;
    e.dollars = 50;
    r.seenStacks = p[0].id;
  },
  surplus: ({r,h}) => { r.toldStacks = h.moves[0].stacks = 5; r.seenStacks += ",return.5"; },
  change: ({e}) => e.stacksSlidBack = 1,
  rollBroken: ({w}) => w.game.happenings.push({kind:"roll_broken",tick,rollsLeft:0,looseStacks:1}),
  duplicateReader: ({r,p}) => r.seenStacks = [p[0],p[1],p[2],p[2]].map(t=>t.id).join(","),
  duplicateObject: ({w,p}) => w.things.list.push(structuredClone(p[1])),
  lostId: ({p}) => p[2].id = "other",
  otherSeat: ({e}) => e.seat = "Vince",
  noPayment: ({w}) => w.game.happenings = [],
  missingStamp: ({w}) => delete w.things.shownEarly,
  staleStamp: ({w}) => w.things.shownEarly.tick = tick,
  outsidePrefix: ({w}) => w.things.shownEarly.n = 0,
  unsettled: ({r}) => r.unsettledStacks = 1,
  mixed: ({h}) => h.moves.push({do:"knock"}),
  stillOwned: ({p}) => p[0].owner = "You",
  inFlight: ({p}) => p[1].data.path = true,
};
function stamp(name) {
  const w = V.emptyWorld(V.config,seed,"live"), i = V.stillInputs(tick,V.config);
  w.tick = tick;
  const h = w.hands, r = h.more.reader, n = name === "ante" ? 1 : 4;
  const stack = (id,at) => V.makeThing(w.things,"stack",at,{id,data:{spot:"pot",pile:-1}});
  stack("old",[-.02,y,-.09]);
  const p = points.slice(0,n).map((at,j)=>stack("stack.You."+j,at));
  V.makeThing(w.things,"stack",landing,{id:"fall",owner:"You",data:{spot:"pile"}});
  w.things.happened.push({what:"landed",on:"felt",id:"fall",at:[...landing],speed:.81});
  const e = {tick,hand:1,seat:"You",stacks:n,dollars:n*10,allIn:false,
    ...(n===1 ? {kind:"ante_paid"} : {kind:"move",round:"after_draw",move:"raise",
      lastRaiseAllowed:false,raisedWhose:"Vince",foldedWhenCheckWasFree:false,stacksSlidBack:0,why:null})};
  w.game.happenings = [e];
  w.things.shownEarly = {tick:tick+1,n:1,happened:[]};
  h.moves = [{do:"push_stacks",stacks:n}];
  r.seenStacks = p.map(t=>t.id).sort().join(",");
  r.toldStacks = n;
  mutations[name]({w,i,h,r,e,p});
  return {w,i};
}
function frozen(x) {
  if (x && typeof x === "object" && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const item of Object.values(x)) frozen(item);
  }
  return x;
}
function emit(api, sample) {
  const {w,i} = structuredClone(sample);
  const ctx = {config:api.config,clock:api.clockNumbers(),random:api.createRandom(seed)};
  const before = JSON.stringify([{...w,sound:null},i]);
  const sound = api.createSoundSystem();
  sound.init(w,ctx);
  assert.equal(api.soundMoneyLanded(w,ctx),1);
  sound.step(w,i,tick,ctx);
  assert.equal(JSON.stringify([{...w,sound:null},i]),before);
  return w.sound.events;
}
for (const name of Object.keys(mutations)) {
  const sample = frozen(stamp(name));
  const old = emit(V,sample), actual = emit(C,sample);
  const pushes = rows => rows.filter(r=>r.id==="money.push");
  const drops = rows => rows.filter(r=>r.id==="money.drop");
  assert.equal(drops(old).length,1);
  assert.equal(drops(old)[0].tick,tick);
  assert.equal(drops(old)[0].action,"play");
  assert.deepEqual(drops(old)[0].at,landing);
  assert.deepEqual(drops(actual),drops(old));
  assert.equal(pushes(old).length,name==="noPayment"?0:1);
  const expected = structuredClone(old);
  const push = pushes(expected)[0];
  if (push) {
    const seat = name==="otherSeat"?"seat:Vince":"seat:You";
    assert.equal(push.source,seat);
    assert.equal(push.action,"play");
    assert.equal(push.tick,tick);
    assert.ok(push.gain>0);
    assert.deepEqual(push.at,V.placeOf(seat,sample.w,V.config));
  }
  const positive = name==="ante" || name==="raise";
  if (positive) {
    const at = name==="ante" ? points[0] : [.0275,y+.003,.06];
    const got = pushes(actual)[0].at;
    assert.notDeepEqual(got,push.at);
    for (let a=0;a<3;a++) assert.ok(Math.abs(got[a]-at[a])<1e-12,name);
    push.at = got;
  }
  assert.deepEqual(actual,expected,name);
  assert.equal(JSON.stringify(actual),JSON.stringify(expected),name);
  console.log(name, sha(JSON.stringify(old)),sha(JSON.stringify(actual)),
    positive ? JSON.stringify({before:pushes(old)[0],after:pushes(actual)[0],drop:drops(actual)[0]}) : "identical");
}
console.log("PASS",Object.keys(mutations).length,"paired cases");
