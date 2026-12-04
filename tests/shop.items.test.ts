import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import {
  ALL_SHOP_EVENT_NAMES,
  CAMERA_RECHARGE_SECONDS,
  createShopEngine,
  isFlareLit,
  isManFrosted,
  isManSooty,
  isManWet,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SHOP_ITEMS,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";
import { SHOP_EVENTS } from "../src/talk/data";

describe("shop.items — all 18 items and 125 script/shop_events.json parity", () => {
  it("handles darts without ever sticking in a man and separates player bullseye", () => {
    const shop = createShopEngine();
    // Player bullseye raises use.darts.bull; non-player throw (Vince G3.05) does NOT.
    const playerBull = shop.useItem({ item: "darts", kind: "throw_board", bullseye: true, byPlayer: true });
    expect(playerBull.effect.events.map((e) => e.event)).toEqual(["use.darts.bull"]);

    const vinceBull = shop.useItem({ item: "darts", kind: "throw_board", bullseye: true, byPlayer: false });
    expect(vinceBull.effect.events).toEqual([]);

    // Dart at a man: caught (catch.palm) or bounces off jacket (darts.bounce), zero injury.
    const caught = shop.useItem({ item: "darts", kind: "throw_at_man", man: "Sal", caught: true });
    expect(caught.effect.sounds.map((s) => s.id)).toContain("catch.palm");
    expect(caught.effect.notes).toContain("dart_never_sticks_in_man");
    expect(caught.resolutions[0].injured).toBe(false);

    const bounce = shop.useItem({ item: "darts", kind: "throw_at_man", man: "Donnie", caught: false });
    expect(bounce.effect.sounds.map((s) => s.id)).toContain("darts.bounce");
    expect(bounce.resolutions[0].injured).toBe(false);
  });

  it("handles rubber ball: Donnie/Vince catch with free hand (temper 0), Sal never catches, head bounce is specific", () => {
    const shop = createShopEngine();
    const dCatch = shop.useItem({ item: "ball", kind: "throw_at_man", man: "Donnie", freeHandInReach: true });
    expect(dCatch.resolutions[0].event).toBe("use.ball.catch.donnie");
    expect(shop.temper.temper.Donnie).toBe(0);

    const vCatch = shop.useItem({ item: "ball", kind: "throw_at_man", man: "Vince", freeHandInReach: true });
    expect(vCatch.resolutions[0].event).toBe("use.ball.catch.vince");
    expect(shop.temper.temper.Vince).toBe(0);

    // Sal never catches even if freeHandInReach is true; off head raises use.ball.head.sal.
    const sHead = shop.useItem({ item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true, freeHandInReach: true });
    expect(sHead.resolutions[0].event).toBe("use.ball.head.sal");
    expect(sHead.effect.sounds.map((s) => s.id)).toContain("ball.head");
    expect(shop.temper.temper.Sal).toBe(1);
  });

  it("handles camera recharge, printsKept cap, and center-man targeting", () => {
    const shop = createShopEngine();
    const rechargeTicks = secondsToTicks(CAMERA_RECHARGE_SECONDS);

    const shot1 = shop.useItem({ item: "camera", kind: "snap", centerMan: "Sal" });
    expect(shot1.effect.blocked).toBeFalsy();
    expect(shot1.resolutions[0].event).toBe("use.camera.shot.sal");
    expect(shop.temper.temper.Sal).toBe(0);

    // Immediate second press is blocked while flash recharges.
    const blocked = shop.useItem({ item: "camera", kind: "snap", centerMan: "Vince" });
    expect(blocked.effect.blocked).toBe(true);
    expect(blocked.resolutions).toHaveLength(0);

    // Take printsKept + 3 photos after recharging each time -> capped at printsKept (6).
    for (let i = 0; i < config.shop.printsKept + 3; i++) {
      shop.advanceTicks(rechargeTicks);
      shop.useItem({ item: "camera", kind: "snap", centerMan: i % 2 === 0 ? "Donnie" : null });
    }
    expect(shop.recovery.room.prints).toHaveLength(config.shop.printsKept);
  });

  it("handles boombox play/stop/eject/tape-end and wires music.tape", () => {
    const shop = createShopEngine();
    expect(shop.recovery.room.radioDucked).toBe(false);

    const play = shop.useItem({ item: "boombox", kind: "play" });
    expect(shop.recovery.room.boomboxPlaying).toBe(true);
    expect(shop.recovery.room.radioDucked).toBe(true);
    expect(play.resolutions[0].event).toBe("use.boombox.play");
    expect(play.effect.sounds.some((s) => s.id === config.music.tape.id && s.kind === "music")).toBe(true);
    expect(play.effect.sounds.some((s) => s.id === "tape.hiss")).toBe(true);

    const stop = shop.useItem({ item: "boombox", kind: "stop" });
    expect(shop.recovery.room.boomboxPlaying).toBe(false);
    expect(shop.recovery.room.radioDucked).toBe(false);
    expect(stop.resolutions[0].event).toBe("use.boombox.stop");
    expect(
      stop.effect.sounds.some(
        (s) => s.id === config.music.tape.id && s.kind === "music" && s.action === "stop",
      ),
    ).toBe(true);

    // Eject while playing raises use.boombox.stop and stops music.tape (kit/13-SHOP.md:69; shop_events.json:301).
    shop.advanceTicks(secondsToTicks(config.talk.betweenCausesSeconds) + 1);
    shop.useItem({ item: "boombox", kind: "play" });
    const eject = shop.useItem({ item: "boombox", kind: "eject" });
    expect(shop.recovery.room.boomboxPlaying).toBe(false);
    expect(eject.resolutions[0].event).toBe("use.boombox.stop");
    expect(eject.effect.sounds.some((s) => s.id === "tape.buttons")).toBe(true);
    expect(
      eject.effect.sounds.some(
        (s) => s.id === config.music.tape.id && s.kind === "music" && s.action === "stop",
      ),
    ).toBe(true);

    // Tape running out raises nothing.
    shop.advanceTicks(secondsToTicks(config.talk.betweenCausesSeconds) + 1);
    shop.useItem({ item: "boombox", kind: "play" });
    const ended = shop.useItem({ item: "boombox", kind: "tape_end" });
    expect(ended.resolutions).toHaveLength(0);
    expect(shop.recovery.room.radioDucked).toBe(false);
  });

  it("handles hairspray fire ordering, flare, firecrackers, bottle rocket, and extinguisher extinguishing all flames", () => {
    const shop = createShopEngine();
    shop.useItem({ item: "lighter", kind: "flick" });
    shop.useItem({ item: "flare", kind: "strike" });
    expect(isFlareLit(shop.recovery, shop.tick)).toBe(true);

    // Hairspray through flame raises use.hairspray.fire FIRST, then per-man events, and applies soot.
    const fire = shop.useItem({ item: "hairspray", kind: "spray_through_flame", men: ["Sal", "Donnie"] });
    expect(fire.resolutions.map((r) => r.event)).toEqual([
      "use.hairspray.fire",
      "use.hairspray.fire.sal",
      "use.hairspray.fire.donnie",
    ]);
    expect(isManSooty(shop.recovery, "Sal", shop.tick)).toBe(true);
    expect(isManSooty(shop.recovery, "Donnie", shop.tick)).toBe(true);

    // Extinguisher puts out flare, lighter, cigar, soot fire, and frosts hit men.
    const ext = shop.useItem({ item: "extinguisher", kind: "blast", men: ["Vince", "Sal"] });
    expect(ext.resolutions.map((r) => r.event)).toEqual([
      "use.extinguisher.blast.vince",
      "use.extinguisher.blast.sal",
    ]);
    expect(isFlareLit(shop.recovery, shop.tick)).toBe(false);
    expect(shop.recovery.room.lighterLit).toBe(false);
    expect(shop.recovery.room.cigarLit).toBe(false);
    expect(shop.recovery.room.sootFireActive).toBe(false);
    expect(isManFrosted(shop.recovery, "Vince", shop.tick)).toBe(true);
    expect(isManFrosted(shop.recovery, "Sal", shop.tick)).toBe(true);
  });

  it("handles clippers and hair tonic across Sal, Donnie, and Vince including new-night reset", () => {
    const shop = createShopEngine();
    const gap = secondsToTicks(config.talk.betweenCausesSeconds) + 1;

    expect(shop.salBald()).toBe(true);
    expect(shop.donnieMustacheWhole()).toBe(true);

    // Cut Donnie's mustache and mullet -> donnieMustacheWhole becomes false.
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    expect(shop.donnieMustacheWhole()).toBe(false);
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mullet" });
    expect(shop.recovery.hair.donnieMulletCut).toBe(true);

    // Tonic restores both Donnie's hair and mustache (temper 0).
    const beforeDonnieTemper = shop.temper.temper.Donnie;
    const dGrow = shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Donnie" });
    expect(dGrow.resolutions[0].event).toBe("use.tonic.grow.donnie");
    expect(shop.donnieMustacheWhole()).toBe(true);
    expect(shop.recovery.hair.donnieMulletCut).toBe(false);
    expect(shop.temper.temper.Donnie).toBe(beforeDonnieTemper);

    // Shaking tonic on Donnie again while whole raises use.tonic.nothing.donnie (+1 temper).
    shop.advanceTicks(gap);
    const dNothing = shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Donnie" });
    expect(dNothing.resolutions[0].event).toBe("use.tonic.nothing.donnie");
    expect(shop.temper.temper.Donnie).toBe(Math.min(3, beforeDonnieTemper + 1));

    // Sal before tonic: head pat raises hands.head.sal; clippers on bald top raises use.clippers.bald.sal.
    const headBefore = shop.handOnMan({ kind: "head_pat", man: "Sal" });
    expect(headBefore.resolutions[0].event).toBe("hands.head.sal");
    shop.advanceTicks(gap);
    const baldClip = shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "bald" });
    expect(baldClip.resolutions[0].event).toBe("use.clippers.bald.sal");

    // Tonic on Sal grows full head of luxurious hair -> salBald becomes false, shuffle event pending.
    shop.advanceTicks(gap);
    const sGrow = shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });
    expect(sGrow.resolutions[0].event).toBe("use.tonic.grow.sal");
    expect(shop.salBald()).toBe(false);

    // First shuffle after tonic raises use.tonic.shuffle once.
    expect(shop.onShuffleStart()).toBe(true);
    expect(shop.raisedEvents.some((e) => e.event === "use.tonic.shuffle")).toBe(true);
    expect(shop.onShuffleStart()).toBe(false);

    // After tonic: hand on Sal's head is hands.hair.sal, and clippers raise use.clippers.newhair.sal.
    shop.advanceTicks(gap);
    const headAfter = shop.handOnMan({ kind: "head_pat", man: "Sal" });
    expect(headAfter.resolutions[0].event).toBe("hands.hair.sal");
    shop.advanceTicks(gap);
    const newHairClip = shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "bald" });
    expect(newHairClip.resolutions[0].event).toBe("use.clippers.newhair.sal");

    // New night resets Sal to bald again.
    shop.onNewNight();
    expect(shop.salBald()).toBe(true);
    expect(shop.donnieMustacheWhole()).toBe(true);
  });

  it("can raise every single one of the 125 events declared in script/shop_events.json (1:1 parity)", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 100, rolls: 40, potDollars: 0 } });
    const gap = secondsToTicks(config.talk.betweenCausesSeconds) + 2;
    const serveTicks = secondsToTicks(REACH_UNDER_SECONDS) + secondsToTicks(SLIDE_ACROSS_SECONDS) + 2;

    // 1. buy.* (21 events)
    shop.pickUpCard(); // buy.card
    // Trigger buy.short temporarily with a fresh poor engine
    const poorShop = createShopEngine({ wallet: { looseStacks: 0, rolls: 0, potDollars: 50 } });
    poorShop.buyDirect("lighter"); // buy.short

    for (const item of SHOP_ITEMS) {
      shop.buyDirect(item.id);
      shop.advanceTicks(serveTicks);
    }
    shop.buyDirect("lighter"); // buy.again
    shop.advanceTicks(serveTicks);

    // 2. use.* (54 events)
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      shop.useItem({ item: "lighter", kind: "flame_at_man", man });
      shop.useItem({ item: "darts", kind: "throw_at_man", man, caught: false });
      shop.useItem({ item: "ball", kind: "throw_at_man", man, hitHead: false, freeHandInReach: false });
      shop.useItem({ item: "quarters", kind: "throw_at_man", man });
      shop.onHandEnd();
      shop.advanceTicks(secondsToTicks(CAMERA_RECHARGE_SECONDS) + 1);
      shop.useItem({ item: "camera", kind: "snap", centerMan: man });
      shop.onHandEnd();
      shop.useItem({ item: "hairspray", kind: "spray", men: [man] });
      shop.onHandEnd();
      shop.useItem({ item: "firecrackers", kind: "throw_single", man });
      shop.onHandEnd();
      shop.useItem({ item: "extinguisher", kind: "blast", men: [man] });
      shop.onHandEnd();
      shop.advanceTicks(gap);
    }
    shop.useItem({ item: "darts", kind: "throw_board", bullseye: true, byPlayer: true });
    shop.useItem({ item: "ball", kind: "throw_at_man", man: "Donnie", freeHandInReach: true });
    shop.useItem({ item: "ball", kind: "throw_at_man", man: "Vince", freeHandInReach: true });
    shop.useItem({ item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true });
    shop.useItem({ item: "boombox", kind: "play" });
    shop.useItem({ item: "boombox", kind: "stop" });
    shop.onHandEnd();
    shop.useItem({ item: "hairspray", kind: "spray_through_flame", men: ["Sal", "Vince", "Donnie"] });
    shop.onHandEnd();
    shop.useItem({ item: "flare", kind: "strike" });
    shop.useItem({ item: "firecrackers", kind: "light_string" });
    shop.useItem({ item: "bottle_rocket", kind: "launch" });
    shop.useItem({ item: "bottle_rocket", kind: "spent" });

    // Clippers & tonic (all 16 hair events)
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Donnie" }); // nothing.donnie
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Vince" }); // nothing.vince
    shop.onHandEnd();
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mullet" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "skin" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" });
    shop.onHandEnd();
    shop.useItem({ item: "clippers", kind: "cut", man: "Vince", zone: "skin" });
    shop.onHandEnd();
    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "sides" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "bald" });
    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "skin" });
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Donnie" }); // grow.donnie
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Vince" }); // grow.vince
    shop.handOnMan({ kind: "head_pat", man: "Sal" }); // hands.head.sal (before tonic!)
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" }); // grow.sal
    shop.onShuffleStart(); // use.tonic.shuffle
    shop.advanceTicks(gap);
    shop.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" }); // nothing.sal
    shop.useItem({ item: "clippers", kind: "cut", man: "Sal", zone: "newhair" });

    // 3. hands.* (44 events) — clear Vince's rest-of-hand dodge stance between reaches (kit/13-SHOP.md:104).
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      shop.onHandEnd();
      shop.handOnMan({ kind: "slap", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "fist", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "pat", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "drink_splash", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "hair_ruffle", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "throw_peanut", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "throw_cards", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "throw_cash", man, stacks: 1 });
      shop.handOnMan({ kind: "throw_other", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "cigar_cutter", man });
      shop.onHandEnd();
      shop.handOnMan({ kind: "grab", man, thing: "glass" });
      shop.onHandEnd();
      shop.handOnMan({ kind: "grab", man, thing: "cards" });
      shop.onHandEnd();
      shop.handOnMan({ kind: "grab", man, thing: "money" });
      shop.advanceTicks(gap);
    }
    shop.onHandEnd();
    shop.handOnMan({ kind: "grab", man: "Sal", thing: "cigar" });
    shop.handOnMan({ kind: "grab", man: "Vince", thing: "toothpick" });
    shop.onHandEnd();
    shop.handOnMan({ kind: "grab", man: "Donnie", thing: "chain" });
    shop.handOnMan({ kind: "grab", man: "Vince", thing: "jacket" });

    // 4. temper.*.2 and temper.*.3 (6 events) via fresh temper engine so each man hits 2 (with null moment) and 3
    const tShop = createShopEngine({ wallet: { looseStacks: 20, rolls: 0, potDollars: 0 } });
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      tShop.handOnMan({ kind: "throw_other", man }); // step 1
      tShop.advanceTicks(gap);
      tShop.handOnMan({ kind: "throw_other", man }); // step 2 (null moment -> temper.<man>.2)
      tShop.advanceTicks(gap);
      tShop.useItem(
        { item: "clippers", kind: "cut", man, zone: "skin" },
        { uid: "clippers_1", kind: "clippers" },
      ); // step 3 -> temper.<man>.3
    }

    const raisedSet = new Set([
      ...shop.raisedEvents.map((e) => e.event),
      ...poorShop.raisedEvents.map((e) => e.event),
      ...tShop.raisedEvents.map((e) => e.event),
    ]);
    const expectedSet = new Set(SHOP_EVENTS.map((e) => e.event));

    expect(ALL_SHOP_EVENT_NAMES).toHaveLength(125);
    expect([...raisedSet].sort()).toEqual([...expectedSet].sort());
  });

  it("wets a man on drink splash from bottle, glass, or beer and dries off after dryOffSeconds", () => {
    const shop = createShopEngine();
    shop.useItem({ item: "whiskey_bottle", kind: "pour_on_man", man: "Vince" });
    expect(isManWet(shop.recovery, "Vince", shop.tick)).toBe(true);
    shop.advanceTicks(secondsToTicks(config.shop.dryOffSeconds));
    expect(isManWet(shop.recovery, "Vince", shop.tick)).toBe(false);
  });
});
