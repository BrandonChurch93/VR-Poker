import { readLedger } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/ledger.mjs";
import { kitRemakeOf, isRest9Row, rest9Guard, secondWhyKitNow } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/rest.mjs";
import { restNow } from "/home/user/workspace/VR-Poker/pipeline/sound/restplan.mjs";
const ledger = readLedger("/home/user/workspace/VR-Poker/audio/LEDGER.csv");
const now = restNow();
for (const k of ["B2.r01", "D2.r02", "C10.r01", "F1.26"]) {
  const u = now.units.find((x) => x.key === k);
  console.log(k, u ? JSON.stringify({ how: u.how, credits: u.credits, first: u.first }) : "not a unit now", u ? JSON.stringify(kitRemakeOf(ledger, u)) : "");
}
const ok = now.units.filter((u) => kitRemakeOf(ledger, u).ok).map((u) => u.key);
console.log("units with the kit's remake due now:", ok.join(" "));
