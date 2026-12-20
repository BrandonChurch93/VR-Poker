import { Matrix4 } from "three";

export const transform = (x: number, y = 0, z = 0, yaw = 0) => ({
  position: { x, y, z },
  orientation: { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) },
});
export function pair(x = 0) {
  return {
    transform: transform(x),
    views: ["left", "right"].map((eye, i) => ({
      eye, transform: transform(x + (i ? .03 : -.03)),
      projectionMatrix: new Float32Array(new Matrix4().makePerspective(-1, 1, 1, -1, 1, 10).elements),
    })),
  };
}
