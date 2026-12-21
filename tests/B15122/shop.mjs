// One still of the stock; three of the card. Not play or purchase evidence.
import { freeDiskGb, openPage, pngOf, record } from "../../tools/lib/page.mjs";
import { config, git } from "../../tools/lib/paths.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, relative } from "node:path";
import assert from "node:assert/strict";

const K = "12ae87145f6eddabe405728a8561f56d80172ce5";
const output = resolve(process.argv[2]);
assert(relative(".", output).startsWith("../"));
assert.equal(git("status", "--porcelain"), "");
assert.equal(git("diff","--name-only",K,"HEAD","--","src","config","public","tools","package-lock.json"),"");
mkdirSync(output);
const c = config(), tier = "rough", seed = c.seed, format = c.formats.seatStill;
const eyes = [0,c.seat.eyeHeightM,c.seat.tableDiameterM/2 + 0.30];
function room() {
  const gb=freeDiskGb();
  console.log(new Date().toISOString(), gb, "GiB");
  assert(gb >= 5);
}
room();
const site = await openPage({...format, tier, seed, query:{preset:"show.things"}});
const {page}=site;
try {
  const load = async (preset,ticks,script=[])=>{
    const input={preset,ticks,script,seed};
    const made=await page.evaluate(async (args)=>{
      const t=await window.vrPoker.makeTake(args);
      await window.vrPoker.loadTake(t.text);
      await document.fonts.ready;
      return t;
    },input);
    const slices=JSON.parse(made.text).slices;
    return {take:{...input,sha256:made.sha256},at:(key,t)=>slices[key].findLast(([tick])=>tick<=t)[1]};
  };
  async function shoot(file, take, view, frame, camera, evidence) {
    room();
    const png=pngOf(await page.evaluate(async({view,frame,camera})=>{
      window.vrPoker.setCamera(camera?.place??null,camera?.aim,camera?.fov);
      return window.vrPoker.still(view,frame);
    },{view,frame,camera}));
    const sha256=createHash("sha256").update(png).digest("hex");
    const data=record({K,head:git("rev-parse","HEAD"),tier,format,view,frame,camera,take,evidence,sha256});
    writeFileSync(join(output,file+".png"),png);
    writeFileSync(join(output,file+".png.record.json"),JSON.stringify(data,null,2)+"\n");
    console.log(file,sha256);
  }
  const rows=await load("show.things",120);
  const shown=rows.at("shop",8).shown??[];
  const list=rows.at("things",8).list.filter(t=>t.where!=="away"&&t.id.startsWith("bought."));
  console.log("shown",shown.length,"on table",list.length);
  await shoot("things", rows.take, "shop.things",4,null,{shown,list});
  // As in pipeline/look/bench/shop_tools/capture.mjs, use the reading lens at eye position.
  // Keep the same hand take for both faces; do not purchase.
  const held=await load("shop.card.held",510,[
    {tick:200,presses:["shop.category:Bad ideas"]},
    {tick:360,presses:["shop.tile:flare"]}
  ]);
  for(const [name,t] of [["lying",8],["front",330],["big",490]]) {
    const thing=held.at("things",t).list.find(t=>t.kind==="house_card");
    const {card,cardOpen}=held.at("shop",t);
    console.log(name,thing.p,thing.heldBy,card);
    if(name!=="lying"){
      assert.equal(thing.heldBy,"left");
      assert(cardOpen && card.category==="Bad ideas");
      if(name==="big") assert(card.view==="detail"&&card.selected==="flare");
      else assert(card.view!=="detail");
    }
    const camera={place:eyes,aim:thing.p,fov:name==="lying"?18:26};
    await shoot(name,held.take,"eyes",t/2,camera,{thing,card,cardOpen});
  }
  const errors=site.consoleLines.filter(l=>/^(error|pageerror)/.test(l));
  console.log("errors", errors.length, errors.slice(0,3));
} finally {await site.close();}
