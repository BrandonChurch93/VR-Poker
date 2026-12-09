const root="/home/user/workspace/VR-Poker";process.chdir(root);
import fs from "node:fs";
const T = await import(`${root}/pipeline/sound/timing.mjs`);
const R = await import(`${root}/pipeline/sound/lib/retime.mjs`);
const W = await import(`${root}/pipeline/sound/lib/words.mjs`);
const heardAll = JSON.parse(fs.readFileSync("audio/records/words-heard.json","utf8")).heard;
const crypto = await import("node:crypto");
const sha=(f)=>crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const rows = T.timeCuts({ ids: ["B3.05","C4.05","D2.41","E2.05"], write:false, run:false });
const cfg = JSON.parse(fs.readFileSync("config/showcase.json","utf8")).elevenlabs.checks.sameWords;
const syl = new Set(cfg.wordless.syllables.map(s=>s.toLowerCase()));
const bare=(w)=>String(w).toLowerCase().replace(/[^a-z0-9]/g,"");
const wordless=(w)=>{const b=bare(w);return syl.has(b)||/^(ha|he|ah|eh|hah|heh){2,}$/.test(b)||/^a?(ha)+h?$/.test(b)};
const extra = { "B3.05":[["ohh","oh"]], "E2.05":[["a","of"]] };
for (const r of rows) {
  const id=r.id; const s=sha(r.wav);
  const hearings=["small.en","medium.en"].map(m=>heardAll[`${s}:${m}`]).filter(Boolean);
  const pairs=extra[id]??[];
  const sameWord=(a,b)=>{const x=bare(a),y=bare(b);return x===y||pairs.some(([p,q])=>(x===p&&y===q)||(x===q&&y===p))};
  const row={kind:r.cut.kind,characters:r.came};
  const asIs=R.timeRow(row,r.aligned,r.sound,undefined,{hearings:hearings.map(h=>({model:h.model,words:h.words})),sameWord:(a,b)=>bare(a)===bare(b)});
  // the trial: leading wordless syllables of the hearing left out; the trial pair
  const trimmed=hearings.map(h=>{const ws=[...h.words];while(ws.length&&wordless(ws[0].w))ws.shift();return {model:h.model,words:ws}});
  const trial=R.timeRow(row,r.aligned,r.sound,undefined,{hearings:trimmed,sameWord});
  console.log(id,"| hearings",hearings.length,"| as the code is:",asIs.passed,asIs.state,"| trial:",trial.passed,trial.state,trial.by,"|",String(trial.why).slice(0,260));
  if(trial.passed) console.log("   words:",trial.wordTimes.map(w=>`${w.w}@${w.start}-${w.end}`).join(" "));
  console.log("   sound runs:",JSON.stringify(r.sound.runs?.map(x=>[x.from?.toFixed?.(2)??x[0],x.to?.toFixed?.(2)??x[1]])).slice(0,300));
}
