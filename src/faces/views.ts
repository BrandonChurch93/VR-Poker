// FOR THE DIAGNOSTIC VIEWS of kit/04-LOOK.md, section 9: plain data to draw. Drawing it over the
// picture is the engine's.
import type { Vec3 } from "../core/world";
import type { Face, Seat } from "./types";

/** The shapes of a face that are not 0, largest first. */
export const shapesView = (face: Face): { name: string; value: number }[] =>
  Object.entries(face.shapes)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || (a.name < b.name ? -1 : 1));

const rotate = (seat: Seat, yaw: number, pitch: number, length: number): Vec3 => {
  const f = seat.forward;
  const u = seat.up;
  const l: Vec3 = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]];
  const cp = Math.cos(pitch);
  const x = Math.sin(yaw) * cp;
  const y = -Math.sin(pitch);
  const z = Math.cos(yaw) * cp;
  return [seat.eyes[0] + (l[0] * x + u[0] * y + f[0] * z) * length, seat.eyes[1] + (l[1] * x + u[1] * y + f[1] * z) * length, seat.eyes[2] + (l[2] * x + u[2] * y + f[2] * z) * length];
};

/** Two lines in room space: where the head points and where the eyes point, each `length` metres long. */
export const gazeView = (face: Face, seat: Seat, length = 0.6): { head: [Vec3, Vec3]; eyes: [Vec3, Vec3] } => {
  const headYaw = face.head.yaw + face.shoulders.yaw;
  const eyeYaw = headYaw + (face.eyes.left.yaw + face.eyes.right.yaw) / 2;
  const eyePitch = face.head.pitch + (face.eyes.left.pitch + face.eyes.right.pitch) / 2;
  return {
    head: [seat.eyes, rotate(seat, headYaw, face.head.pitch, length)],
    eyes: [seat.eyes, rotate(seat, eyeYaw, eyePitch, length)],
  };
};
