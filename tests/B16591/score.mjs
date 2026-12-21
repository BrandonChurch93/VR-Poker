// Scope: listener follow during a verified in-word interval, not loudspeaker output.
// Independent quaternion-to-matrix columns (position, -Z, +Y).
function basis({p,q:[x,y,z,w]}) {
  return [...p, -2*(x*z+y*w), -2*(y*z-x*w), 2*(x*x+y*y)-1,
    2*(x*y-z*w), 1-2*(x*x+z*z), 2*(y*z+x*w)];
}
const error = (a,b) => {
  if (!b || a?.length !== b.length || !a.every(Number.isFinite) || !b.every(Number.isFinite)) return null;
  return Math.max(...a.map((x,i)=>Math.abs(x-b[i])));
};
const peak = a => a.length && a.every(Number.isFinite) ? Math.max(...a) : null;
const values = params => params.calls.map(call => call?.[0]);
const fresh = (params,frame) => params.calls.every(call => call?.[2] === frame);

export function score(report, frames, manifest) {
  const { about, sit, info, pictures, siteAfter } = report;
  const sources = info.voices.map(v => ({
    serial:v.serial, lines:v.meta.lines, sha256:v.meta.sha, nodes:v.nodes,
    frame:v.frame, when:v.when, atStart:v.now, offset:v.offset, seconds:v.seconds,
    rate:v.rate, detune:v.detune, stops:v.stops, ended:v.ended, disconnected:v.removed
  }));
  const eligible = [], draws = [];
  for (const f of frames) {
    const a = f.read, h = f.xr.head;
    if (f.mode !== "live" || !f.xr.on || !f.xr.presenting || !f.seated || !h || !f.head || !a) continue;
    const target = basis(h), tickHead = basis(f.head);
    const common = { frame:f.frame, tick:f.tick, advanced:f.tick-f.tickBefore, pose:f.amount,
      clock:a.now, tickGap:error(tickHead,target), listenerError:error(a.listener.actual,target),
      scheduleError:error(values(a.listener), target), fresh:fresh(a.listener,f.frame) };
    draws.push(common);
    if (a.state !== "running" || !(a.now > f.after?.now)) continue;
    for (const v of a.active) {
      const s = sources.find(s=>s.serial===v.serial);
      const e = f.rows?.findLast(e=>e.kind==="line" && e.action==="play" && !e.silent && e.at &&
        !e.loop && s.lines.some(l=>l.id===e.id));
      if (!e || !s.nodes?.includes("PannerNode") || !(v.rms > .0001 && v.gain > 0) ||
          s.rate !== 1 || v.rate !== 1 || s.detune !== 0 || v.detune !== 0) continue;
      const timing = manifest.items[e.id].timing;
      // Exclude edges where native start processing or a quantum might
      // straddle a word boundary, and windows containing a possible stop.
      const lag = Math.max(0,s.atStart-s.when);
      const low = v.at - lag - .015, high = v.at + (a.after-a.now) + .015;
      const word = timing?.passed && timing.words.find(t=>t.start<=low && high<=t.end);
      if (!word || low<0 || high>=s.seconds || s.stops.some(([issued,t])=>issued<=a.after && t<=a.after)
          || s.ended<=a.after || s.disconnected<=a.after) continue;
      const speaker = e.source?.split(".")[0];
      const mouth = f.mouths[speaker];
      eligible.push({ ...common, serial:v.serial, id:e.id, speaker, at:v.at, rms:v.rms, gain:v.gain,
        word:[word.start,word.end], target, tickHead, listener:a.listener.actual, scheduled:values(a.listener),
        panning:v.model, pan:v.pan.actual, mouth, panError:error(v.pan.actual,mouth),
        panScheduleError:error(values(v.pan),mouth), panFresh:fresh(v.pan,f.frame) });
    }
  }
  const distinct = rows => rows.filter(r=>r.advanced===0 && r.tickGap > .001);
  const maxes = rows => ({
    native:peak(rows.map(r=>r.listenerError)), scheduled:peak(rows.map(r=>r.scheduleError)),
    panner:peak(rows.map(r=>r.panError)), pannerScheduled:peak(rows.map(r=>r.panScheduleError))
  });
  const coverage = {
    totalFrames:frames.length, lastTick:report.last, xrReads:draws.length, nativeVoiceStarts:sources.length,
    inWord:eligible.length, inWordTurn:eligible.filter(r=>r.pose!==0).length,
    noTickDivergenceInWord:distinct(eligible).length, noTickDivergenceAll:distinct(draws).length,
    noTickMaxErrors:maxes(distinct(eligible)), maxErrors:maxes(eligible),
    staleWrites:eligible.filter(r=>!r.fresh).length,
    stalePanner:eligible.filter(r=>!r.panFresh).length,
    ids:[...new Set(eligible.map(r=>r.id))],
    voicesWithCenterAndTurn:sources.filter(s=>eligible.some(r=>r.serial===s.serial && r.pose===0)
      && eligible.some(r=>r.serial===s.serial && Math.abs(r.pose)===1)).map(s=>s.serial),
    outsideInWord:"unknown", tolerancePerComponent:0.00001
  };
  return { about, profile:sit.profile, version:sit.version, siteUnchanged:about.site.sha256===siteAfter.sha256,
    clicks:info.clicks, observerFaults:info.faults.length, pageErrors:report.errors.length, missing:report.missing.length,
    coverage, pictures:pictures.map(p=>({ ...p, read:draws.find(r=>r.frame===p.frame) })), sources, eligible };
}
