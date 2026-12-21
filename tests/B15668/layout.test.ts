// One Chromium DOM, no renderer or server. Install the production listener block
// against a recording stage, then deliver its exact events to a live night.
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import { chromium, type Browser } from "playwright-core";
import { beforeAll, afterAll, it, expect } from "vitest";
import { config } from "../../src/core/config";
import { copy } from "../../src/copy";
import { tableLine } from "../../src/capture/pagewords";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { sub, toRoom } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { helpOnWrist } from "../../src/ui/help";
import { readTheList } from "../../src/sound/testing/listread";

const read = (s: string) => readFileSync(s, "utf8");
const html = read("index.html").replace(/<script[^>]*><\/script>/g, "");
const main = read("src/main.ts");
// Include writeNote and *both* nested gates (mode and game preset).
const start = main.indexOf("function writeNote(");
const end = main.indexOf("\n  return api;", start);
if (start < 0 || end < 0) throw Error("Check main.ts listener boundaries");
const block = main.slice(start,end);
if (!block.endsWith("\n      }\n    }\n  }")) throw Error("Check listener closing gates");
const listener = (await transformWithOxc(
  read("src/hands/desktop-letters.ts").replace(/^export /gm, "") + `
  document.body.dataset.page = "seated";
  const canvas = document.querySelector("#view"), noteBox = document.querySelector("#note");
  const world = {game:{over:false},hands:{autoplay:false},ui:{screen:"seated"}};
  const mode = "live", address = {stats:false}, livePage = true, stubModes = [];
  const copy = {seated:${JSON.stringify(copy.seated)}}, isGamePreset = () => true, preset = "night.later";
  const config = {game:{stackValue:${config.game.stackValue}}};
  const tableLine = () => window.lineAtContact;
  const shortcuts = {marks:()=>[],press:()=>{throw Error("Unexpected shortcut")}};
  const mouseKeys = ${read("src/hands/mouse-keys.json")};
  const mouseTakesKey = (w, code, focused) => !focused && w.ui.screen==="seated" &&
    mouseKeys.keys.some(k=>k.codes.includes(code));
  window.eventsSeen = [];
  const api = {drawn:()=>null, seated:()=>true, headset:{state:()=>({on:false})}, contextHold:{state:()=>({lost:false})},
    mouse:e=>{window.eventsSeen.push(e); return true;}};
  ` + block,
  "B15668-listener.ts"
)).code;

let browser: Browser;
beforeAll(async () => {
  console.log((await readTheList()).said);
  browser = await chromium.launch({headless:true, args:["--disable-gpu"]});
});
afterAll(async () => { await browser?.close(); });

for (const how of ["Backquote","resize","unchanged","keyboard"] as const) {
  it("stationary contact on " + how, async () => {
    const narrow = how === "Backquote" || how === "keyboard";
    const page = await browser.newPage({viewport:{width:narrow ? 821 : 1280,height:720}});
    try {
      const errors: string[] = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.setContent(html);
      await page.addScriptTag({content:listener});
      expect(errors).toEqual([]);
      const night = startNight({mode:"live", preset:"night.later", seed:15661, byHands:true, autoplay:false});
      const {engine} = night, w = engine.world;
      const {aim,from} = gameViews["room.v1"];
      const aspect = 16/9;
      const mouse = mouseHands(config,tablePort,{aspect,fovDegrees:eyesFovDegrees(config,aspect),ahead:sub(aim,from)});
      night.setSource(mouse);
      const flush = async () => {
        const events: MouseEvent[] = await page.evaluate("window.eventsSeen.splice(0)");
        for (const event of events) mouse.push(w.tick,event);
        return events;
      };
      const presses: string[] = [], moves: string[] = [];
      const step = (n = 1) => {
        for (let i=0;i<n;i++) {
          engine.step(1);
          presses.push(...w.hands.presses);
          moves.push(...w.hands.moves.map(m=>m.do));
        }
      };
      for (let t=0;t<5000 && w.game.pending?.actor !== "You";t++) step();
      step(120);
      for (const key of ["w","h"]) {
        await page.keyboard.down(key); await flush(); step();
        await page.keyboard.up(key); await flush(); step();
      }
      step(175);
      expect(w.ui.helpOpen && w.ui.watchUp).toBe(true);
      presses.length = moves.length = 0;
      const box = async () => (await page.locator("#view").boundingBox())!;
      const before = await box();
      const spot = helpOnWrist(config).spots.leave;
      const [x,y] = mouse.screenOf(toRoom(w.hands.left.wrist,spot.at))!;
      const cx = before.x + before.width*(1+x)/2, cy = before.y + before.height*(1-y)/2;
      if (how === "keyboard") await page.keyboard.down("r");
      else { await page.mouse.move(cx,cy); await page.mouse.down(); }
      const down = await flush();
      for (let t=0;t<145 && !w.ui.hold;t++) step();
      expect(w.ui.hold?.item).toBe(how === "keyboard" ? "setSeat" : "leave");
      const contact = w.ui.hold!.fromTick;
      step(contact + config.clock.tickHz - w.tick);
      expect(presses).toEqual([]);
      await page.evaluate("window.lineAtContact = " + JSON.stringify(tableLine(w,config.game.stackValue)));
      if (how === "resize") await page.setViewportSize({width:821,height:720});
      else if (how === "unchanged") await page.evaluate("window.dispatchEvent(new Event('resize'))");
      else await page.keyboard.press("Backquote");
      await page.evaluate("new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))");
      const after = await box(), layout = await flush();
      step(90);
      if (how === "keyboard") await page.keyboard.up("r");
      else await page.mouse.up();
      const up = await flush(); step(90);
      console.log(JSON.stringify({how,before,after,cx,cy,contact,down,layout,up,presses,moves,over:w.game.view?.nightOver,errors}));
      expect(errors).toEqual([]);
      if (how === "unchanged") {
        expect(after).toEqual(before);
        expect(presses).toEqual(["watch.leave"]);
        expect(moves).toEqual(["leave"]);
      } else if (how === "keyboard") {
        expect(after).not.toEqual(before);
        expect(presses).toEqual(["watch.seat"]);
        expect(moves).toEqual([]);
      } else {
        expect(after).not.toEqual(before);
        expect(presses).toEqual([]);
        expect(moves).toEqual([]);
        expect(w.game.view?.nightOver).toBe(false);
        expect(w.game.pending).toEqual({actor:"You",what:"ante"});
        expect(layout.filter(e=>e.type==="cancel")).toHaveLength(1);
        expect(up.some(e=>e.type==="up")).toBe(false);
      }
    } finally { await page.close(); }
  }, 90_000);
}
