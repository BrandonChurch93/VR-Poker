// Timing only: no sound factory, render, key change or media playback.
import assert from "node:assert/strict";
import {config} from "../../src/core/config.ts";
import {createShopEngine} from "../../src/shop/engine.ts";
import {BOOM_DOOR,doorShare} from "../../src/shop/boomdoor.ts";
import {PART_ROWS} from "../../pipeline/sound/lib/parts.mjs";

export function timing(places=[]){
  const shop=createShopEngine(),hz=config.clock.tickHz;
  shop.buyDirect("boombox");shop.advanceTicks(10*hz);
  const press=kind=>shop.useItem({item:"boombox",kind});
  press("eject");shop.advanceTicks(BOOM_DOOR.openTicks);
  const first=shop.tick,from=shop.sounds.length;
  press("play");
  const rows=shop.sounds.slice(from);
  assert.deepEqual(rows.map(r=>r.id),["tape.buttons","tape.load","tape.hiss",config.music.tape.id]);
  assert(rows.every(r=>r.tick===first));
  const room=shop.recovery.room;
  const at=n=>doorShare(room.tapeDoorOpen,room.tapeDoorMovedAtTick,room.tapeDoorOpenAtMove,first+n);
  const shut=BOOM_DOOR.shutTicks;
  assert.equal(at(0),1);assert(at(shut-1)>0&&at(shut)===0);
  const silence=PART_ROWS["tape.load"].join;
  const windows=places.map(({key,start,end})=>({
    key,startFrame:start,endFrame:end,startTick:start*hz/48000,endTick:end*hz/48000,
    onsetAfterClosureMs:1000*(start/48000-shut/hz),doorAtStart:at(start*hz/48000),
  }));
  return {tickHz:hz,openTicks:BOOM_DOOR.openTicks,shutTicks:shut,shutSeconds:shut/hz,
    simultaneous:rows.map(r=>r.id),earliestT3ExcludingSounds:2*silence.minSeconds,
    standardGapsAlone:2*silence.startSeconds,windows};
}
