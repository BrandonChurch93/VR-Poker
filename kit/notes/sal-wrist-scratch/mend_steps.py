p='src/scenes/sal/built/sip.ts'
s=open(p).read()
old="  clearStandingGlass(world: SipWorld, towardGrip?: boolean | number): boolean;\n"
assert s.count(old)==1
s=s.replace(old,"  clearStandingGlass(world: SipWorld, towardGrip?: boolean | number, justCut?: boolean): boolean;\n")
old="    clearStandingGlass(world, towardGrip = false) {\n"
assert s.count(old)==1
s=s.replace(old,"    clearStandingGlass(world, towardGrip = false, justCut = false) {\n")
old="        const gm = gripShare * u;\n"
assert s.count(old)==1
new="""        // The grip's weight in the push. On the step a reaching sip is cut and the two after it (`justCut`; the
        // mix's shares there are 0.978, 0.910, 0.800 of 9 steps) the weight keeps the share until his hand is
        // past the glass (0.16 where `u` has 0.04), so the push is continuous with the sip's own guard the
        // step before (share 1): by `u` from the cut's step the direction changed its side in one step where
        // his chest stood low (tests/scene.sal.walkhome-seeds: 66.2 mm on seed 8, the seventh cutter, a sip
        // cut at its step 8). From the third step after the cut, and where nothing was cut, share x `u` as it
        // stood, to the bit: the ninth cutter needs the turn there (67.0 mm over his own with the weight kept).
        const gm = gripShare * (justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : u);
"""
s=s.replace(old,new)
open(p,'w').write(s)
p='src/scenes/sal/built/man.ts'
s=open(p).read()
old="""      return reaching(blendBase) ? share : 0;
    };
"""
assert s.count(old)==1
new=old+"""    /**
     * Whether the reaching sip that `cutReachShare` counts was cut `back` steps before this one at most
     * CUT_HELD_STEPS puppet steps ago: the tick, less `back` steps, less the start of the pose laid over the
     * sip in the mix. False where the share is 0. A function of the state and the tick; nothing is kept.
     */
    const cutReachJust = (back = 0): boolean => {
      if (cutSipEase || carryingCutSip || !blendBase || blendChain.length === 0) return false;
      if (now.as === "PLAYS" && SIP_GLASS_WINDOWS[now.name]) return false;
      const reaching = (p: Now): boolean => {
        const row = p.as === "PLAYS" ? SIP_GLASS_WINDOWS[p.name] : undefined;
        return !!row && p.step < row.grab;
      };
      let over = -1;
      for (let bi = 1; bi < blendChain.length && over < 0; bi++) if (reaching(blendChain[bi]!.pose)) over = bi - 1;
      if (over < 0) {
        if (!reaching(blendBase)) return false;
        over = blendChain.length - 1;
      }
      // The chain's first pose began at `actionSince`; each one under it at the start its `befores` row holds.
      const history = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
      const since = over === 0 ? s.actionSince : history[over - 1]?.since;
      if (since === undefined || !Number.isFinite(since)) return false;
      const steps = Math.floor((safeTick - since) / k) - back;
      return steps >= 0 && steps <= CUT_HELD_STEPS;
    };
"""
s=s.replace(old,new)
old="""          if (sipRig.clearStandingGlass(safeWorld, shareBack)) {
            wristGuard.apply();
            sipRig.clearStandingGlass(safeWorld, shareBack);
"""
assert s.count(old)==1
s=s.replace(old,"""          const justBack = cutReachJust(back);
          if (sipRig.clearStandingGlass(safeWorld, shareBack, justBack)) {
            wristGuard.apply();
            sipRig.clearStandingGlass(safeWorld, shareBack, justBack);
""")
old="      const towardGrip: boolean | number = sipRowNow ? (sipMixed ? blendChain[0]!.weight : true) : cutReachShare();\n"
assert s.count(old)==1
s=s.replace(old,old+"      const justCut = !sipRowNow && cutReachJust();\n")
old="const GLASS_CARRY: readonly number[] = [0.64, 0.4, 0.16];\n"
assert s.count(old)==1
s=s.replace(old,old+"/** The puppet steps after the one that cut a reaching sip on which the glass's guard keeps the grip's weight. */\nconst CUT_HELD_STEPS = 2;\n")
n=s.count("sipRig.clearStandingGlass(safeWorld, towardGrip)")
assert n==4, n
s=s.replace("sipRig.clearStandingGlass(safeWorld, towardGrip)","sipRig.clearStandingGlass(safeWorld, towardGrip, justCut)")
open(p,'w').write(s)
