export interface EyeRestRecord {
  file: string;
  sha256: string;
  eyeRest: {
    left: [number, number, number, number];
    right: [number, number, number, number];
  };
  nodeForwardDeg: {
    left: { yaw: number; pitch: number };
    right: { yaw: number; pitch: number };
  };
}

export function parseGlbJson(buf: Buffer): Record<string, unknown>;
export function readEyeRestFromGlb(filePath: string): EyeRestRecord;
