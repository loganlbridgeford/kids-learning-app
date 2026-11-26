const cameraTilt = 55;
const cameraBack = 10.8;
const cameraPivot = 2.2;

export const LEVEL_DEFAULTS = {
  arenaRadius: 30,
  bounds: { minX: -18, maxX: 18, minZ: -18, maxZ: 16 },
  archerMinDistance: 13,
  fogNear: 26,
  fogFar: 78,
  cameraFar: 180,
  cameraBack,
  cameraPivot,
  cameraLookAhead: 2.6,
  cameraTilt,
  cameraHeight: (cameraBack + cameraPivot) * Math.tan(cameraTilt * Math.PI / 180),
  swordRange: 3.6,
  waveArcDeg: 105,
  waveRotateDeg: 120,
  waveStartDeg: -90,
  archerWindupSec: 1.5,
  arrowTargets: ["noah"]
};
