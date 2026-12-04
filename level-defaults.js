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
  swordRange: 2.2,
  shieldReach: 2.2,
  shieldArc: 1.05,
  waveArcDeg: 105,
  waveRotateDeg: 120,
  waveStartDeg: -90,
  archerWindupSec: 1.5,
  meleePerWave: 2,
  meleeSwingDamage: 14,
  meleeWindupSec: 1.5,
  meleeGuardConeDeg: 110,
  meleeMoveSpeed: 2.6,
  meleeWeapons: [
    { kind: "sword", reach: 2.6 },
    { kind: "spear", reach: 3.2 },
    { kind: "club", reach: 2.3 }
  ],
  knightMaxHp: 100,
  knightInvulnSec: 0.85,
  spiritPushback: 1.4,
  spiritStaggerSec: 0.45,
  arrowTargets: ["noah"]
};
