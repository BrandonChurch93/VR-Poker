# B3654 B: the cut's road in the ship step. Applied to the tree's pipeline/sound/lib/ship.mjs and thirdhold.mjs.
import re
root='/home/user/workspace/VR-Poker/'
p=root+'pipeline/sound/lib/ship.mjs'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:80])
    s=s.replace(a,b)
rep('import { checkLoop, loopCut, crossfadeLoop, checkOne, strayTicks, STRAY_TAIL_SECONDS, checkReadBack, cutPerf, soundingParts, peak, db, NOT_SILENT_MIN_DB, PIECE_MIN_SECONDS } from "../../../tools/lib/audiochecks.mjs";',
    'import { checkLoop, loopCut, crossfadeLoop, checkOne, checkSound, strayTicks, STRAY_TAIL_SECONDS, checkReadBack, cutPerf, soundingParts, peak, db, NOT_SILENT_MIN_DB, PIECE_MIN_SECONDS } from "../../../tools/lib/audiochecks.mjs";')
rep('import { thirdHold, thirdHoldWords } from "./thirdhold.mjs";','import { thirdHold, thirdHoldWords, thirdCut, makeThirdCut, thirdCutWords } from "./thirdhold.mjs";')
rep('''      continue;
    }
    const samplePeak = r1(db(peak(d.mono)));
    const g = gainFor(src, ctx.truePeakMaxDb, ctx.checks.peakMinDb, samplePeak);''',
'''      continue;
    }
    // A third take that ships as a cut (lib/thirdhold.mjs; the lead's B3654 B, Dec 8, 2026). The cut is made here
    // from the kept take, at no call, and read by the kit's checks as they stand; it, and not the take, goes on
    // down this road. A kept file of other bytes than the take the ruling was made on is not cut and ships nothing.
    const takeSrc = src;
    let thirdCutFlag = [];
    let thirdCutFacts = null;
    const cutDef = row.kind === "one" ? thirdCut(row.id, take, src) : null;
    if (cutDef) {
      const takeSha = sha(src);
      const nothing = (why) => {
        notShipped.push({ row: row.id, take, why });
        lines.push(`- Take ${take}: NOTHING SHIPS: ${why}`);
      };
      if (takeSha !== cutDef.sha256) {
        nothing(`take ${take}: the kept file \\`${path.basename(src)}\\` has other bytes (sha256 ${takeSha.slice(0, 16)}) than the take ${cutDef.rule} was made on (sha256 ${cutDef.sha256.slice(0, 16)}): it is not cut, and a take that is not the one ruled on ships nothing; the game treats the row as a stand-in`);
        continue;
      }
      const own = checksFor(row, ctx.checks, path.basename(src));
      const asBought = checkOne(d.mono, d.rate, own)[0];
      const m = makeThirdCut(d.chans, d.rate, cutDef);
      fs.mkdirSync(ctx.workDir, { recursive: true });
      const cutWav = path.join(ctx.workDir, `${row.id}.take${take}.thirdcut.wav`);
      fs.writeFileSync(cutWav, wordCutWav(m.chans, d.rate, wavHeader));
      const cd = decode(cutWav);
      const kit = checkSound(cd.mono, cd.rate, row, own).map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
      if (kit.some((l) => l.startsWith("FAIL"))) {
        fs.rmSync(cutWav, { force: true });
        nothing(`take ${take}: the cut of \\`${path.basename(src)}\\` by ${cutDef.rule} did not pass the kit's checks as they stand (${kit.filter((l) => l.startsWith("FAIL")).join("; ")}): a cut whose checks did not pass ships nothing, there is no fourth buy, and the game treats the row as a stand-in`);
        continue;
      }
      thirdCutFacts = { by: cutDef.rule, held: cutDef.held, take: path.relative(ctx.root, src), takeSha256: takeSha, takeSeconds: r3(d.seconds), takeAsBought: `${asBought.pass ? "PASS" : "FAIL"}: ${asBought.name}: ${asBought.detail}`, out: { from: cutDef.out.from, to: cutDef.out.to }, fadeSeconds: cutDef.fadeSeconds, removedSeconds: r3(m.removedSeconds), cutSeconds: r3(m.cutSeconds), padSeconds: r3(m.padSeconds), seconds: r3(m.seconds), checks: kit };
      thirdCutFlag = [thirdCutWords(cutDef, m, takeSha.slice(0, 16))];
      lines.push(`- LISTEN TO FIRST at Review stop 2: \\`${row.takes > 1 ? `${row.id}.${take}` : row.id}\\` IS ${thirdCutFlag[0]}`);
      lines.push(`- Take ${take}: the take as it was bought, by the check as it stands: ${thirdCutFacts.takeAsBought}`);
      lines.push(`- Take ${take}: the kit's checks on the cut (${m.seconds.toFixed(3)} s): ${kit.join("; ")}`);
      src = cutWav;
      d = cd;
    }
    const samplePeak = r1(db(peak(d.mono)));
    const g = gainFor(src, ctx.truePeakMaxDb, ctx.checks.peakMinDb, samplePeak);''')
rep('''    const base = { row: row.id, kind: row.kind, group: row.group, take, source: path.relative(ctx.root, src), machineChecks:''',
    '''    const base = { row: row.id, kind: row.kind, group: row.group, take, source: path.relative(ctx.root, takeSrc), machineChecks:''')
rep('''      lines.push(`- \\`${id}\\`: take ${take}, the whole take (${d.seconds.toFixed(3)} s; its sound runs''',
    '''      lines.push(`- \\`${id}\\`: take ${take}, ${thirdCutFacts ? "the cut of the take" : "the whole take"} (${d.seconds.toFixed(3)} s; its sound runs''')
rep('''    const flags = [...(restored ? [restored] : []), ...(managerFlag ? [managerFlag] : []), ...ownFlag, ...strayFlag, ...loopFlag];
    if (loopFlag.length) fs.rmSync(src, { force: true });''',
    '''    const flags = [...thirdCutFlag, ...(restored ? [restored] : []), ...(managerFlag ? [managerFlag] : []), ...ownFlag, ...strayFlag, ...loopFlag];
    if (loopFlag.length || thirdCutFacts) fs.rmSync(src, { force: true });''')
rep(''': stray ? "the stretch, the fade out, the level" : "the whole take at the level that ships")}`);''',
    ''': stray ? "the stretch, the fade out, the level" : thirdCutFacts ? "the cut of the take, with its silence after it, at the level that ships" : "the whole take at the level that ships")}`);''')
rep('''...(wordLoop ? { wordLoop } : {}), ...(flags.length ? { listenFirst: flags } : {}), files, ...heldOne });
  }
  return { entries, lines, notShipped };''',
    '''...(wordLoop ? { wordLoop } : {}), ...(thirdCutFacts ? { thirdCut: thirdCutFacts } : {}), ...(flags.length ? { listenFirst: flags } : {}), files, ...heldOne });
  }
  return { entries, lines, notShipped };''')
open(p,'w').write(s)
