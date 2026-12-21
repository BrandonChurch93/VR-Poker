# B15162 desktop guide measurements and L stills index

The local guide was checked on commit 2e91d82425422d59e28197448e85fc1114a9661d, tree 724603fc3ae7736e691523122f7f250bf1f588d0. This evidence branch contains the earlier B15153 stills, not a new build or a deployment.

## Browser measurements, not screenshots

V1 job 37359 on December 20, 2026 at 19:03:12 MT exited 0. The keyboard opened How to play, scrolled through the rows, and Escape restored focus to the opener at each size. These are transcribed DOM measurements, not pixel judgements. No JPEG was captured at either size. No browser replay was made.

Each label occurred once and was measured at its own scrolled position. Numbers are row top and bottom in CSS pixels relative to the dialog. All descriptions had 16px type, no label overlap or horizontal overflow. The Y, Fold and Last hand text each matched the README exactly once after stripping Markdown backticks. The Shop row was checked for fit only.

| Viewport | Dialog height | Y | Fold | Last hand | Shop |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1220×722 | 690 | 512–584 | 496–592 | 564–660 | 584–656 |
| 876×432 | 400 | 272–344 | 256–352 | 284–380 | 304–376 |

U1 job 92574: 9 tests passed (desktop-layout/guide 2, desktop-layout/stakes 3, tools.keystable 4). T1 job 24531: tsc --noEmit exited 0. B15166 later changed README line 30 only on 40a9478618bb73bd80802ba7b30d5a629e15a176, not the rows checked here.

## Original L JPEGs, before the B15162 copy edits

Source build 77744960e84f712b58a7f8d3af8bb9789b1d02b8. All six originals are already committed at d5215edff666113c7938365ece06307854f7221f under deliver/looks/B15153. The two guide stills show the previous wording, not the B15162 changes. The four hand stills show the second card marked, then unmarked, the payout, and the next ante. No additional frames were captured. All six SHA-256s were checked against the initial visit files and the committed manifest.

| File | Dimensions | Git blob | SHA-256 |
| --- | --- | --- | --- |
| guide-fold.jpg | 1280x900 | 54fc8aadaffc054ee0db6960fe10d60f0a210671 | efa5566bb85299f255b81f36cb4e8b7128e679cbded7814e0fbeb5c7bfd9e594 |
| guide-keys.jpg | 1280x900 | 6a0ad979955ae09c600438d2002991a0985ce21d | c0bd0d116542be6fc8c54ac0ee5b7481ce667c71c2ad651858cb5f13c7df4356 |
| marked.jpg | 1280x900 | 4272ff7245696c59eae51e821a47d82c4e9327d7 | dbe0bae614112855c5a1dbc1f0376bc739815d4214aae692b75d06ed93b219ea |
| next-ante.jpg | 1280x900 | b7c92bab7163e6c10dbda4c44dd38a9b376c17b0 | 815424ff122e3ca08ea8be0a6652f8088cb271409b8e958a5f310e459e33ad41 |
| payout.jpg | 1280x900 | 566351b72b97d0a9b7d6a44c8ecb6761ad554fba | daab2ed3c89d80fa2898a1437fadfddc8d70569da4acfd83f92bc9cc94236c66 |
| unmarked.jpg | 1280x900 | 455f39e6c88be332128c856fcb487c16bde0ddcc | 90d073276f7fd4b28ea98dda721f45dcf00e0a92aaf39e03756fa97195cdbc30 |

## Check driver as executed outside the repository

Original SHA-256: 47f28c3fc84495d31c0df1dc136c49bddb758b261e85b0a139282f3840c09837. The working directory was the candidate checkout L, with the following driver in its parent. This is a transcript of the check, not a change to the project's tests.

```js
     1	import assert from "node:assert/strict";
     2	import fs from "node:fs";
     3	import {createServer} from "./L/node_modules/vite/dist/node/index.js";
     4	import {launch} from "./L/tools/lib/browser.mjs";
     5	import {freePort} from "./L/tools/lib/page.mjs";
     6	const readme=fs.readFileSync("README.md","utf8").replaceAll("`","");
     7	const port=await freePort(),origin="http://127.0.0.1:"+port;
     8	const server=await createServer({server:{host:"127.0.0.1",port,strictPort:true,hmr:false,watch:null},logLevel:"error",clearScreen:false});
     9	let session;
    10	try{
    11	 await server.listen();
    12	 session=await launch({width:1220,height:722,frameLimit:true});
    13	 const {page}=session,errors=[];
    14	 page.on("pageerror",e=>errors.push(e.message));
    15	 await page.route("**/*",r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    16	 await page.goto(origin+"/?seed=17&tier=rough&w=384&h=216");
    17	 await page.waitForSelector("#sit:enabled");
    18	 const key=k=>page.keyboard.press(k);
    19	 const d=page.locator("#how-to");
    20	 await key("Tab");await key("Tab");
    21	 for(const [width,height] of [[1220,722],[876,432]]){
    22	   await page.setViewportSize({width,height});
    23	   await page.waitForSelector("#how-open:focus-visible");await key("Enter");await d.waitFor({state:"visible"});
    24	   const scroll=async k=>{await key(k);await page.waitForTimeout(300)};
    25	   await scroll("Home");
    26	   for(const label of ["Y","Fold","Last hand","Shop"]){
    27	     const read=()=>d.evaluate((d,label)=>{
    28	       const all=[...d.querySelectorAll("dt")].filter(t=>t.textContent===label);
    29	       const dt=all[0],dd=dt.nextElementSibling,box=d.getBoundingClientRect(),a=dt.getBoundingClientRect(),b=dd.getBoundingClientRect();
    30	       return {n:all.length,text:dd.textContent,top:Math.min(a.top,b.top)-box.top,end:Math.max(a.bottom,b.bottom)-box.top,h:box.height,
    31	        px:parseFloat(getComputedStyle(dd).fontSize),fits:box.top>=0&&box.bottom<=innerHeight&&box.left>=0&&box.right<=innerWidth&&a.right<b.left&&d.scrollWidth<=d.clientWidth&&dd.scrollWidth<=dd.clientWidth};
    32	     },label);
    33	     let row=await read();
    34	     for(let n=0;n<40&&row.end>row.h-12;n++){await scroll("ArrowDown");row=await read()}
    35	     console.log(width,height,label,JSON.stringify(row));
    36	     assert.equal(row.n,1);assert(row.fits&&row.px>=16&&row.top>0&&row.end<row.h);
    37	     if(label==="Shop")continue;
    38	     assert.equal(readme.split(row.text).length,2);
    39	     if(label==="Fold")assert.match(row.text,/face up or down.*keep the mouse button down.*aim at an opponent.*press Shift\+T/);
    40	     if(label==="Y")assert.match(row.text,/press Y.*your hand or the table.*press Y again.*offer is still open/);
    41	     if(label==="Last hand")assert.match(row.text,/release to play.*rest there for 1\.2 seconds before the offer ends.*Wait 20 seconds/);
    42	   }
    43	   await key("Escape");await page.waitForSelector("#how-open:focus-visible");
    44	 }
    45	 assert.deepEqual(errors,[]);console.log("PASS");
    46	}finally{await session?.close();await server.close()}
    47
```
