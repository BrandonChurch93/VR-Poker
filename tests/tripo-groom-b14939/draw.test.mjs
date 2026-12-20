import {it, expect} from "vitest";
import {createServer} from "vite";
import {chromium} from "playwright-core";
import {writeFileSync,mkdirSync,statfsSync} from "node:fs";
import {config} from "../../src/core/config";
import {createEngine} from "../../src/core/engine";
import {makeSystems} from "../../src/core/systems";
import regions from "../../src/faces/hair.regions.json";

// Direct shop events in a separate engine, never a claim of a physical purchase, aim or contact.
function fixture() {
  const set = makeSystems();
  const engine = createEngine({seed:1987,mode:"capture",preset:"night.first",config,systems:set.systems,autoplay:true});
  const shop = set.shop.engine();
  engine.step(600);
  const read = () => {
    const {donnieMulletCut,donnieMustacheWhole} = engine.world.shop.hair;
    return {donnieMulletCut,donnieMustacheWhole};
  };
  const change = action => {
    shop.useItem({man:"Donnie",...action});
    engine.step(1);
    return read();
  };
  return {virgin:read(),lip:change({item:"clippers",kind:"cut",zone:"mustache"}),
    both:change({item:"clippers",kind:"cut",zone:"mullet"}),tonic:change({item:"tonic",kind:"shake_on_man"})};
}

it.each(["rough","preview"])("%s: same submitted Donnie, two strips, tonic",async tier=>{
  const {bavail,bsize}=statfsSync(".");
  expect(bavail*bsize).toBeGreaterThan(5*2**30);
  const states = fixture();
  const set = tier==="rough"?"rough":"film";
  const row = regions.men.donnie[set];
  const srv=await createServer({server:{host:"127.0.0.1",port:14939,strictPort:true,hmr:false}});
  let browser;
  try {
    await srv.listen();
    browser=await chromium.launch({args:["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--enable-webgl","--ignore-gpu-blocklist"]});
    const page=await browser.newPage();
    const errors=[],urls=[];
    page.on("pageerror",e=>errors.push(String(e)));
    page.on("response",r=>{if(r.url().includes("donnie-head.")) urls.push([r.status(),new URL(r.url()).pathname]);});
    await page.goto("http://127.0.0.1:14939/?mode=capture&preset=hand.before-draw&seed=1987&tier="+tier+"&w=480&h=400&dart=0",{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>!!window.vrPoker?.ready,null,{timeout:90000});
    // Leave this browser-only dynamic import out of Vitest's SSR transform.
    const {report,photos}=await page.evaluate(
      'import("/tests/tripo-groom-b14939/probe.js").then(m=>m.compare('+JSON.stringify(states)+','+row.points+'))'
    );
    const out=process.env.GROOM_OUT;
    if(out){
      mkdirSync(out,{recursive:true});
      for(const [name,data] of Object.entries(photos)) writeFileSync(out+"/"+tier+"-"+name+".png",Buffer.from(data,"base64"));
      writeFileSync(out+"/"+tier+".json",JSON.stringify({tier,states,errors,urls,report},null,2)+"\n");
    }
    console.log({states,errors,urls,lip:report.face.lip.fromVirgin,nape:report.back.both.fromLip,seat:report.seat.both.fromVirgin});
    expect(errors).toEqual([]);
    expect(urls.some(([status,url])=>status===200&&url.endsWith("donnie-head."+set+".glb"))).toBe(true);
    expect(states.tonic).toEqual(states.virgin);
    expect(report.face.lip.geometry.head.leftTint).toBe(row.mustacheCutPoints);
    expect(report.face.lip.geometry.head.rightTint).toBe(0);
    expect(report.face.lip.geometry.head.leftMoved).toBe(row.mustacheCutPoints);
    expect(report.face.lip.geometry.head.rightMoved).toBe(0);
    const nape = set==="rough"?"head":"hair";
    for (const side of ["leftMoved","rightMoved"]) {
      expect(report.back.both.geometry[nape][side]).toBeGreaterThan(report.back.lip.geometry[nape][side]);
    }
    expect(report.face.lip.fromVirgin.over8).toBeGreaterThan(0);
    expect(report.back.both.fromLip.over8).toBeGreaterThan(0);
    for(const view of Object.values(report)){
      for(const key of ["lip","both","tonic"]){
        expect(view[key].tick).toBe(view.virgin.tick);
        expect(view[key].pose).toEqual(view.virgin.pose);
      }
      expect(view.tonic.geometry).toEqual(view.virgin.geometry);
      expect(view.tonic.fromVirgin.any).toBe(0);
    }
  } finally {
    await browser?.close();
    await srv.close();
  }
},360000);
