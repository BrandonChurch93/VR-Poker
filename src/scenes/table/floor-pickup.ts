import type { Thing } from "../../core/world";

export interface FloorRect { x0: number; x1: number; z0: number; z1: number }

// Keep the space the player lifted this order from. Neither its old delivery target
// nor its rotation in the hand describes that space. Plain numbers survive replay.
export const rememberFloorPickup = (t: Thing, r: FloorRect): void => {
  t.data.floorFromX0 = r.x0;
  t.data.floorFromX1 = r.x1;
  t.data.floorFromZ0 = r.z0;
  t.data.floorFromZ1 = r.z1;
};

export const floorPickupOf = (t: Thing): FloorRect | null => {
  if ((t.where !== "hand" && t.where !== "air") || typeof t.data?.bought !== "string") return null;
  const { floorFromX0: x0, floorFromX1: x1, floorFromZ0: z0, floorFromZ1: z1 } = t.data;
  if (typeof x0 !== "number" || typeof x1 !== "number" || typeof z0 !== "number" || typeof z1 !== "number") return null;
  return Number.isFinite(x0) && Number.isFinite(x1) && Number.isFinite(z0) && Number.isFinite(z1) && x0 <= x1 && z0 <= z1
    ? { x0, x1, z0, z1 } : null;
};

export const forgetFloorPickup = (t: Thing): void => {
  if (!("floorFromX0" in t.data)) return;
  delete t.data.floorFromX0;
  delete t.data.floorFromX1;
  delete t.data.floorFromZ0;
  delete t.data.floorFromZ1;
};
