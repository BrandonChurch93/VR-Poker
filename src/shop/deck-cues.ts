// Private timing sidecar, never a SoundEvent, playback request or source of shop state.
// Both consumers read the SAME ordered observations. A key position by itself says
// nothing about an accepted command. No clock, timers, prediction or asset access.
import type { Vec3 } from "../core/world";
import { BOOM_DOOR } from "./boomdoor";

export interface DeckEdge {
  readonly kind: "release" | "reseat" | "settled" | "stop" | "retire";
  readonly source: `thing:${string}`;
  readonly tick: number;
  /** Index of the original button or load in this night's unmodified world.sound.events.
   * Settlement uses the reseat index. An eviction or night boundary needs no click. */
  readonly rowIndex: number | null;
  readonly at: Readonly<Vec3> | null;
  /** Hinge share at the transition, not the target flag (which flips immediately). */
  readonly share: number;
}

export interface DeckWindow {
  readonly part: "T1" | "T2" | "T3";
  readonly source: DeckEdge["source"];
  readonly at: Readonly<Vec3>;
  readonly rowIndex: number;
  /** Stable inside this capture. Bind the reader/capture separately; never reuse across nights. */
  readonly token: string;
  readonly startTick: number;
  /** Interruption only; null is natural expiry, NOT an instruction to loop. */
  readonly endTick: number | null;
}

/** Rebuild a sparse prefix (only on an edge). Reconcile by token, not array index.
 * A closed window is never a new live start, even when both edges arrived in one draw.
 * Offline can still render its positive extent. Apply natural sample end and fade outside.
 * For a drain, pass previous unended windows as carry (including expired or missed
 * audio). Keep only unended output for the next drain; no history scan needed. */
export function deckWindows(edges: readonly DeckEdge[], carry: readonly DeckWindow[] = []): readonly DeckWindow[] {
  const windows: DeckWindow[] = carry.filter(w => w.endTick === null);
  const active = new Map<string, number[]>();
  windows.forEach((w, i) => active.set(w.source, [...(active.get(w.source) ?? []), i]));
  for (const e of edges) {
    const open = active.get(e.source) ?? [];
    const first = open.length ? windows[open[0]] : undefined;
    if (e.kind === "settled") {
      if (open.length !== 1 || first?.part !== "T2" || first.rowIndex !== e.rowIndex ||
          e.share !== 0 || first.startTick + BOOM_DOOR.shutTicks !== e.tick) continue;
    } else {
      // Eject on a running deck logs its click BEFORE its music stop. That stop
      // belongs to the old tape, never to the new opening latch.
      if (e.kind === "retire" && first?.part === "T1") continue;
      if (first && first.rowIndex === e.rowIndex && first.startTick === e.tick) continue;
      for (const i of open) windows[i] = { ...windows[i], endTick: e.tick };
      open.length = 0;
      if (e.kind === "stop" || e.kind === "retire") continue;
    }
    if (e.rowIndex === null || !e.at || !e.at.every(Number.isFinite)) continue;
    const part = e.kind === "release" ? "T1" : e.kind === "reseat" ? "T2" : "T3";
    open.push(windows.length);
    windows.push({ part, source: e.source, at: e.at, rowIndex: e.rowIndex,
      token: e.source + "/" + e.rowIndex + "/" + part, startTick: e.tick, endTick: null });
    active.set(e.source, open);
  }
  return windows.filter(w => w.endTick === null || w.endTick > w.startTick);
}
