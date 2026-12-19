import * as THREE from 'three';
import {
  CONVEYOR_HIGH_POS,
  CONVEYOR_LOW_POS,
  CONVEYOR_SPEED_MPS,
  S1_CHUTE_ANGLES_DEG,
  S4_FLAG_ANGLES_DEG,
  S5_HOOK_ANGLES_DEG,
} from '../three/robotHG1';

export type BallColor = 'orange' | 'blue';
export type ClimbZone = 'none' | 'touch' | 'earth' | 'water';
export type BallPhase = 'free' | 'intake' | 'conveyor' | 'hopper' | 'chute';

export interface BallEntity {
  id: number;
  color: BallColor;
  phase: BallPhase;
  // World coordinates (m)
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  // Robot-local coordinates when carried (phase !== 'free')
  lx: number;
  ly: number;
  lz: number;
  lvx: number;
  lvy: number;
  lvz: number;
  convS: number; // ball-centre s on 62° bed; 0.205 deflector contact, 0.2336 paddle release
  transferFree: boolean; // ballistic/chute after paddle release (19/12)
  chuteS: number; // distance along 180 mm S1 chute [0..0.180]
  restingTier: 0 | 1 | 2 | 3;
  mountainIdx: number;
  chutePlacedTimer: number;
  jamWaitTimer: number;
}

export interface MountainSimState {
  id: string;
  cx: number;
  cz: number;
  hasFlag: boolean;
  r1Count: number;
  r2Count: number;
  r3Count: number;
  wrongCount: number;
}

export interface LadderBarDef {
  id: 'west' | 'east';
  start: THREE.Vector3;
  end: THREE.Vector3;
  dir: THREE.Vector3;
  length: number;
  earthBoundaryT: number;
}

export interface MatchScoreSnapshot {
  orangeInFire: number;
  blueR1: number;
  blueR2: number;
  blueR3: number;
  flagsStandard: number;
  flagsFull3Tiers: number;
  wrongBalls: number;
  missionPoints: number;
  climbZone: ClimbZone;
  climbBonusK: number;
  multiplierK: number;
  p12Warnings: number;
  p12Penalties: number;
  s02YellowCards: number;
  finalScore: number;
}

export interface SimStepControls {
  throttle: number; // -1..1
  turn: number; // -1..1
  slowMode: boolean;
  intakeDir: -1 | 0 | 1;
  winchDir: -1 | 0 | 1;
  gateHold: boolean;
}

export interface GatePulseConfig {
  r3Sec: number; // default 0.45
  r2Sec: number; // default 0.30
  fireSec: number; // default 0.26
  r1Sec: number; // default 0.25
}

export interface SimHooks {
  onEffect?: (x: number, y: number, z: number, colorHex: number) => void;
  onFlagPlanted?: (mountainIdx: number) => void;
  onFlagsReset?: () => void;
}

export const BALL_RADIUS = 0.02;
export const TOTAL_BALLS = 300;
export const FIXED_PHYSICS_DT = 1 / 120; // Deterministic 120 Hz substep (identical at 30/60/120 FPS)

const CONV_VEC = CONVEYOR_HIGH_POS.clone().sub(CONVEYOR_LOW_POS);
export const CONV_LEN = CONV_VEC.length(); // 0.222 m centres, 62 deg (new geometry 19/12)
// 19/12 deflector transfer, rechecked in the new ball-unit geometry
// (docs/HINH-HOC-CUM-BONG-MOI-19-12.md): shafts n0, centres 222, belts x+-106
// pitch r11, cleats sweep r36 inside the frame. EVA comb face, lip and speed are
// unchanged, so the ball trajectory below is unchanged; the cleat face releases
// the ball at s213.6, still straight before the high shaft s222.
// NOT a bounce and NOT prototype evidence: paddle pushes the ball up the EVA comb,
// centre margin over the chute lip is only +2.7 mm, friction/restitution unmeasured.
const DEFL_CONTACT_S = 0.205; // centre z-57.7 y230.9
const DEFL_RELEASE_S = 0.2336; // ball-travel parameter: cleat face s185 -> s213.6 (+28.6); centre z-34.7 y259.9
const CHUTE_LIP = { z: -0.0323, y: 0.2342 };
const CHUTE_END_Z = 0.012;
const CHUTE_TAN = Math.tan((14 * Math.PI) / 180);
const CONV_DIR = CONV_VEC.clone().normalize();
const CONV_NORMAL = new THREE.Vector3(0, -CONV_DIR.z, CONV_DIR.y).normalize();

export const MOUNTAIN_DEFS: Array<{ id: string; cx: number; cz: number }> = [
  { id: 'A', cx: -0.32, cz: -0.32 },
  { id: 'B', cx: 0.32, cz: -0.32 },
  { id: 'C', cx: -0.32, cz: 0.32 },
  { id: 'D', cx: 0.32, cz: 0.32 },
];

export const LADDER_BAR_DEFS: LadderBarDef[] = (['west', 'east'] as const).map((side) => {
  const sign = side === 'west' ? -1 : 1;
  const start = new THREE.Vector3(sign * 0.34, 0.65, -1.16);
  const end = new THREE.Vector3(sign * 1.16, 0.65, -0.14);
  const dir = start.clone().sub(end);
  const length = dir.length();
  dir.normalize();
  return {
    id: side,
    start,
    end,
    dir,
    length,
    earthBoundaryT: 430 / 1300,
  };
});

export function createSeededRng(seed = 20260318): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getMountainAt(
  mountains: MountainSimState[],
  x: number,
  z: number
): { idx: number; tier: 0 | 1 | 2 | 3; topY: number; edgeDist: number } {
  for (let i = 0; i < mountains.length; i++) {
    const m = mountains[i];
    const dx = Math.abs(x - m.cx);
    const dz = Math.abs(z - m.cz);
    if (dx <= 0.0745 && dz <= 0.071) {
      return { idx: i, tier: 3, topY: 0.195, edgeDist: Math.min(0.0745 - dx, 0.071 - dz) };
    }
    if (dx <= 0.123 && dz <= 0.125) {
      return { idx: i, tier: 3, topY: 0.115, edgeDist: Math.min(0.123 - dx, 0.125 - dz) };
    }
    if (dx <= 0.152 && dz <= 0.151) {
      return { idx: i, tier: 2, topY: 0.06, edgeDist: Math.min(0.152 - dx, 0.151 - dz) };
    }
    if (dx <= 0.2075 && dz <= 0.2065) {
      return { idx: i, tier: 1, topY: 0.015, edgeDist: Math.min(0.2075 - dx, 0.2065 - dz) };
    }
  }
  return { idx: -1, tier: 0, topY: 0, edgeDist: 1 };
}

export interface FanrocSimState {
  simTimeSec: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  linVel: number;
  angVel: number;
  leftWheelAngle: number;
  rightWheelAngle: number;
  s1TiltStep: number;
  curChuteAngleDeg: number;
  s2ClampOpen: number;
  s3GateOpen: number;
  gatePulseTimer: number;
  gatePulseConfig: GatePulseConfig;
  settleWaitTimer: number;
  shakeTimer: number;
  hopperJammed: boolean;
  beltSlipping: boolean;
  s4FlagStep: number;
  s5HookStep: number;
  hookLatchedOnBar: boolean;
  hookBarIdx: number;
  hookBarT: number;
  hookWorldPos: THREE.Vector3;
  m3Spin: number;
  m4WinchSpool: number;
  winchLowering: boolean;
  hasFlagLoaded: boolean;
  matchPhase: 'idle' | 'standby10s' | 'running' | 'ended';
  standbySec: number;
  timeRemainingSec: number;
  climbZone: ClimbZone;
  prevClimbZone: ClimbZone;
  p12Warnings: number;
  p12Penalties: number;
  s02YellowCards: number;
  p12Cooldown: number;
  s02Cooldown: number;
  standbyPenaltyCooldown: number;
  lastAlert: string | null;
  alertTimer: number;
  alert8Shown: boolean;
  alert10Shown: boolean;
  reachMm: number;
  mountains: MountainSimState[];
  balls: BallEntity[];
  score: MatchScoreSnapshot;
  actionQueue: string[];
}

const DEFAULT_SCORE: MatchScoreSnapshot = {
  orangeInFire: 0,
  blueR1: 0,
  blueR2: 0,
  blueR3: 0,
  flagsStandard: 0,
  flagsFull3Tiers: 0,
  wrongBalls: 0,
  missionPoints: 0,
  climbZone: 'none',
  climbBonusK: 0,
  multiplierK: 1,
  p12Warnings: 0,
  p12Penalties: 0,
  s02YellowCards: 0,
  finalScore: 0,
};

export function createInitialSimState(): FanrocSimState {
  const mountains: MountainSimState[] = MOUNTAIN_DEFS.map((m) => ({
    id: m.id,
    cx: m.cx,
    cz: m.cz,
    hasFlag: false,
    r1Count: 0,
    r2Count: 0,
    r3Count: 0,
    wrongCount: 0,
  }));

  const balls: BallEntity[] = [];
  for (let i = 0; i < TOTAL_BALLS; i++) {
    balls.push({
      id: i,
      color: i < 100 ? 'orange' : 'blue',
      phase: 'free',
      x: 0,
      y: BALL_RADIUS,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      lx: 0,
      ly: BALL_RADIUS,
      lz: 0,
      lvx: 0,
      lvy: 0,
      lvz: 0,
      convS: 0,
      chuteS: 0,
      restingTier: 0,
      mountainIdx: -1,
      chutePlacedTimer: 0,
      jamWaitTimer: 0,
      transferFree: false,
    });
  }

  const state: FanrocSimState = {
    simTimeSec: 0,
    x: -0.53,
    y: 0,
    z: 1.04,
    yaw: Math.PI,
    linVel: 0,
    angVel: 0,
    leftWheelAngle: 0,
    rightWheelAngle: 0,
    s1TiltStep: 0,
    curChuteAngleDeg: S1_CHUTE_ANGLES_DEG[0],
    s2ClampOpen: 0,
    s3GateOpen: 0,
    gatePulseTimer: 0,
    gatePulseConfig: {
      r3Sec: 0.45,
      r2Sec: 0.30,
      fireSec: 0.26,
      r1Sec: 0.25,
    },
    settleWaitTimer: 0,
    shakeTimer: 0,
    hopperJammed: false,
    beltSlipping: false,
    s4FlagStep: 0,
    s5HookStep: 0,
    hookLatchedOnBar: false,
    hookBarIdx: -1,
    hookBarT: 0,
    hookWorldPos: new THREE.Vector3(),
    m3Spin: 0,
    m4WinchSpool: 0,
    winchLowering: false,
    hasFlagLoaded: true,
    matchPhase: 'idle',
    standbySec: 0,
    timeRemainingSec: 180,
    climbZone: 'none',
    prevClimbZone: 'none',
    p12Warnings: 0,
    p12Penalties: 0,
    s02YellowCards: 0,
    p12Cooldown: 0,
    s02Cooldown: 0,
    standbyPenaltyCooldown: 0,
    lastAlert: null,
    alertTimer: 0,
    alert8Shown: false,
    alert10Shown: false,
    reachMm: 268,
    mountains,
    balls,
    score: { ...DEFAULT_SCORE },
    actionQueue: [],
  };

  resetMatchBalls(state, 'ready');
  return state;
}

export function setSimAlert(state: FanrocSimState, msg: string) {
  state.lastAlert = msg;
  state.alertTimer = 2.8;
}

export function resetRobotToStart(state: FanrocSimState) {
  state.x = -0.53;
  state.y = 0;
  state.z = 1.04;
  state.yaw = Math.PI;
  state.linVel = 0;
  state.angVel = 0;
  state.s1TiltStep = 0;
  state.curChuteAngleDeg = S1_CHUTE_ANGLES_DEG[0];
  state.s2ClampOpen = 0;
  state.s3GateOpen = 0;
  state.gatePulseTimer = 0;
  state.settleWaitTimer = 0;
  state.shakeTimer = 0;
  state.hopperJammed = false;
  state.beltSlipping = false;
  state.s4FlagStep = 0;
  state.s5HookStep = 0;
  state.hookLatchedOnBar = false;
  state.hookBarIdx = -1;
  state.hookBarT = 0;
  state.m3Spin = 0;
  state.m4WinchSpool = 0;
  state.winchLowering = false;
  state.hasFlagLoaded = true;
  state.climbZone = 'none';
  state.prevClimbZone = 'none';
  state.p12Warnings = 0;
  state.p12Penalties = 0;
  state.s02YellowCards = 0;
  state.p12Cooldown = 0;
  state.s02Cooldown = 0;
  state.standbyPenaltyCooldown = 0;
  state.alert8Shown = false;
  state.alert10Shown = false;
  state.reachMm = 268;
  state.score = { ...DEFAULT_SCORE };
  state.actionQueue = [];
}

export function resetMatchBalls(
  state: FanrocSimState,
  scatterMode: 'dispenser' | 'ready',
  hooks?: SimHooks
) {
  const rand = createSeededRng(scatterMode === 'dispenser' ? 918273 : 20261218);
  state.mountains.forEach((m) => {
    m.hasFlag = false;
    m.r1Count = 0;
    m.r2Count = 0;
    m.r3Count = 0;
    m.wrongCount = 0;
  });
  hooks?.onFlagsReset?.();

  for (let i = 0; i < TOTAL_BALLS; i++) {
    const b = state.balls[i];
    b.phase = 'free';
    b.restingTier = 0;
    b.mountainIdx = -1;
    b.chutePlacedTimer = 0;
    b.jamWaitTimer = 0;

    {
      // 19/12: the old 'dispenser' spawn fired 300 balls south from up to
      // 0.54 m high; measured headless, 87 of them came to rest ON the
      // mountains and the match started at +283 points nobody earned.
      // Both modes now use the same floor layout; 'dispenser' only drops
      // the balls in from above during the 10 s standby (see below), which
      // is a visual, not a claim about the real dispenser.
      if (b.color === 'orange') {
        const lane = i % 3;
        if (lane === 0) {
          b.x = (i % 2 === 0 ? -1 : 1) * (0.08 + rand() * 0.34);
          b.z = -0.92 + rand() * 0.34;
        } else if (lane === 1) {
          b.x = (i % 2 === 0 ? -1 : 1) * (0.68 + rand() * 0.36);
          b.z = -0.4 + rand() * 0.9;
        } else {
          b.x = (rand() - 0.5) * 0.75;
          b.z = 0.62 + rand() * 0.24;
        }
      } else {
        const zone = i % 4;
        if (zone === 0) {
          b.x = (rand() - 0.5) * 0.85;
          b.z = -0.88 + rand() * 0.26;
        } else if (zone === 1) {
          b.x = (rand() - 0.5) * 0.14;
          b.z = -0.55 + rand() * 1.1;
        } else if (zone === 2) {
          b.x = -0.55 + rand() * 1.1;
          b.z = (rand() - 0.5) * 0.14;
        } else {
          b.x = (i % 2 === 0 ? -1 : 1) * (0.65 + rand() * 0.42);
          b.z = 0.1 + rand() * 0.65;
        }
      }
      // Keep start box clear
      if (Math.hypot(b.x - -0.53, b.z - 1.04) < 0.22) {
        b.z = 0.74;
      }
      const mCheck = getMountainAt(state.mountains, b.x, b.z);
      b.y = mCheck.topY + BALL_RADIUS;
      b.vx = 0;
      b.vy = 0;
      b.vz = 0;
      if (scatterMode === 'dispenser') b.y += 0.22 + (i % 12) * 0.05;
    }
  }
}

export function getCarriedBalls(state: FanrocSimState): BallEntity[] {
  return state.balls.filter((b) => b.phase !== 'free');
}

export function getHopperBalls(state: FanrocSimState): BallEntity[] {
  return state.balls.filter((b) => b.phase === 'hopper' || b.phase === 'chute');
}

export function tryPlantFlag(state: FanrocSimState, hooks?: SimHooks): boolean {
  const flagDeg = S4_FLAG_ANGLES_DEG[state.s4FlagStep] ?? 10.2;
  const flagRad = THREE.MathUtils.degToRad(flagDeg);
  const sinY = Math.sin(state.yaw);
  const cosY = Math.cos(state.yaw);
  const tipLocalZ = 0.0675 + 0.274 * Math.cos(flagRad); // 274 arm (was 282)
  const tipLocalY = 0.375 + 0.274 * Math.sin(flagRad) - 0.072;
  const tipLocalX = -0.112; // flag pivot x-112 in robotHG1 (was -125)
  const tipX = state.x + tipLocalX * cosY + tipLocalZ * sinY;
  const tipZ = state.z - tipLocalX * sinY + tipLocalZ * cosY;
  const tipY = state.y + tipLocalY;

  for (let i = 0; i < state.mountains.length; i++) {
    const m = state.mountains[i];
    if (m.hasFlag) continue;
    const distXZ = Math.hypot(tipX - m.cx, tipZ - m.cz);
    if (distXZ <= 0.115 && tipY >= 0.14 && tipY <= 0.46) {
      m.hasFlag = true;
      hooks?.onFlagPlanted?.(i);
      hooks?.onEffect?.(m.cx, 0.2, m.cz, 0xfacc15);
      return true;
    }
  }
  return false;
}

// Pre-allocated scratch helpers (zero GC)
const _hookLocal = new THREE.Vector3();
const _hookWorld = new THREE.Vector3();
const _barVec = new THREE.Vector3();
const _ptVec = new THREE.Vector3();

// 48x48 Spatial Hash Grid for O(N) ball-to-ball collision
const GRID_N = 48;
const CELL_SIZE = 2.4 / GRID_N;
const gridHeads = new Int32Array(GRID_N * GRID_N);
const gridNext = new Int32Array(TOTAL_BALLS);

function localToWorld(
  rx: number,
  ry: number,
  rz: number,
  sinY: number,
  cosY: number,
  lx: number,
  ly: number,
  lz: number,
  out: BallEntity
) {
  out.x = rx + lx * cosY + lz * sinY;
  out.z = rz - lx * sinY + lz * cosY;
  out.y = ry + ly;
}

function getPulseDurationForStep(cfg: GatePulseConfig, step: number): number {
  if (step === 1) return cfg.r3Sec;
  if (step === 2) return cfg.r2Sec;
  if (step === 3) return cfg.fireSec;
  if (step === 4) return cfg.r1Sec;
  return 0.3;
}

/**
 * Advances simulation by exactly `dt` seconds (should be FIXED_PHYSICS_DT = 1/120).
 */
export function stepFanrocSimulation(
  state: FanrocSimState,
  dt: number,
  controls: SimStepControls,
  hooks?: SimHooks
) {
  state.simTimeSec += dt;
  if (state.alertTimer > 0) {
    state.alertTimer -= dt;
    if (state.alertTimer <= 0) state.lastAlert = null;
  }

  // 1. Match clock
  if (state.matchPhase === 'standby10s') {
    state.standbySec -= dt;
    if (state.standbySec <= 0) {
      state.standbySec = 0;
      state.matchPhase = 'running';
      setSimAlert(state, 'BẮT ĐẦU 3 PHÚT THI ĐẤU!');
    }
  } else if (state.matchPhase === 'running') {
    state.timeRemainingSec -= dt;
    if (state.timeRemainingSec <= 0) {
      state.timeRemainingSec = 0;
      state.matchPhase = 'ended';
      setSimAlert(state, 'HẾT GIỜ! Dừng mọi động cơ và kiểm tra điểm.');
    }
  }

  // Match ended -> freeze active motors/drive
  const matchLockedEnded = state.matchPhase === 'ended';

  // 2. Process queued discrete actions
  while (state.actionQueue.length > 0) {
    const act = state.actionQueue.shift()!;
    if (act === 's1_up') {
      if (state.s4FlagStep >= 3) {
        setSimAlert(state, 'Khóa liên động: Thu tay cờ (4) trước khi hạ máng S1!');
      } else {
        state.s1TiltStep = Math.min(4, state.s1TiltStep + 1);
      }
    } else if (act === 's1_down') {
      // 19/12: chute floor sweep hits throat balls at z>=95 and a pocket ball
      // (past gate s132) would be lifted/spilled. Block stowing to 0 then.
      const pocketBall = state.balls.some((b) => b.phase === 'chute' && b.chuteS > 0.132);
      if (state.s1TiltStep === 1 && pocketBall) {
        setSimAlert(state, 'Khóa liên động: Còn bóng trong túi máng — xả hết rồi mới thu máng!');
        continue;
      }
      if (state.s1TiltStep === 1 && state.s3GateOpen > 0.3) {
        state.s3GateOpen = 0;
      }
      if (state.settleWaitTimer > 0 && state.s1TiltStep >= 1) {
        setSimAlert(state, 'Lưu ý: Chờ lắng 0,8–1,0s rồi lùi thẳng 60–80 mm trước khi nâng máng!');
      }
      state.s1TiltStep = Math.max(0, state.s1TiltStep - 1);
    } else if (act.startsWith('s1_step_')) {
      const step = Number(act.slice(8));
      if (Number.isFinite(step) && step >= 0 && step <= 4) {
        if (step === 0) state.s3GateOpen = 0;
        if (step === 0 && state.balls.some((bb) => bb.phase === 'chute' && bb.chuteS > 0.132)) {
          setSimAlert(state, 'Khóa liên động: Còn bóng trong túi máng — xả hết rồi mới thu máng!');
        } else if (step > 0 && state.s4FlagStep >= 3) {
          setSimAlert(state, 'Khóa liên động: Thu tay cờ (4) trước khi hạ máng S1!');
        } else {
          state.s1TiltStep = step;
        }
      }
    } else if (act === 'gate_pulse') {
      const targetDeg = S1_CHUTE_ANGLES_DEG[state.s1TiltStep] ?? -88;
      const chuteReady =
        state.s1TiltStep >= 1 && Math.abs(state.curChuteAngleDeg - targetDeg) <= 1.8;
      if (state.s1TiltStep === 0) {
        setSimAlert(state, 'Khóa liên động: Chọn nấc máng S1 (R3/R2/Cháy/R1) trước khi xả!');
      } else if (!chuteReady) {
        setSimAlert(state, 'Khóa liên động: Chờ máng S1 tới đúng nấc góc mới mở cửa!');
      } else if (state.hopperJammed) {
        setSimAlert(state, 'Bóng đang bắc cầu ở cổ phễu 96 mm! Bấm B để lắc bóng.');
      } else {
        state.gatePulseTimer = getPulseDurationForStep(state.gatePulseConfig, state.s1TiltStep);
      }
    } else if (act === 'shake_balls') {
      state.shakeTimer = 0.28;
      // Apply real physical shake impulse to all hopper/chute balls
      for (const b of state.balls) {
        if (b.phase === 'hopper' || b.phase === 'chute') {
          b.lvx += (b.id % 2 === 0 ? 1 : -1) * 0.26;
          b.lvz += 0.14;
          b.lvy += 0.08;
        }
      }
      if (state.hopperJammed) {
        state.hopperJammed = false;
        setSimAlert(state, 'Đã lắc bóng (B): Phá bắc cầu cổ phễu 96 mm thành công!');
      } else {
        setSimAlert(state, 'Lắc khay bóng (B): Dồn bóng về cổ phễu.');
      }
    } else if (act === 's4_extend') {
      if (state.s1TiltStep > 0) {
        setSimAlert(state, 'Khóa liên động: Thu máng S1 (phím 1) trước khi vươn tay cờ!');
      } else {
        state.s4FlagStep = Math.min(4, state.s4FlagStep + 1);
      }
    } else if (act === 's4_retract') {
      state.s4FlagStep = Math.max(0, state.s4FlagStep - 1);
    } else if (act === 's2_plant') {
      if (state.hasFlagLoaded && state.s4FlagStep >= 3) {
        if (tryPlantFlag(state, hooks)) {
          state.hasFlagLoaded = false;
          state.s2ClampOpen = 1;
          setSimAlert(state, 'Cắm cờ chân côn Ø34 vào lỗ Ø45 thành công (+20/+40đ)!');
        } else {
          setSimAlert(state, 'Chưa trúng tâm lỗ Ø45 — căn vạch ngắm phải & tiến tới CẮM (10,2°)!');
        }
      } else if (!state.hasFlagLoaded) {
        state.hasFlagLoaded = true;
        state.s2ClampOpen = 0;
        setSimAlert(state, 'Đã nạp lại cờ dự phòng vào kẹp S2.');
      } else {
        setSimAlert(state, 'Hạ tay cờ về TRƯỚC CẮM / CẮM (phím 3) trước khi mở kẹp N!');
      }
    } else if (act === 's5_up') {
      state.s5HookStep = Math.min(3, state.s5HookStep + 1);
    } else if (act === 's5_down') {
      if (state.s5HookStep === 2 && state.hookLatchedOnBar) {
        state.s5HookStep = 1;
        setSimAlert(state, 'S5 đã RÚT: Móc yên ngựa nằm trên xà, giữ T để tời nâng 70–84 mm!');
      } else if (state.y < 0.015 && state.m4WinchSpool < 0.05) {
        state.s5HookStep = Math.max(0, state.s5HookStep - 1);
        if (state.s5HookStep === 0) state.hookLatchedOnBar = false;
      } else {
        state.s5HookStep = Math.max(1, state.s5HookStep - 1);
      }
    } else if (act === 'safe_retract') {
      state.s3GateOpen = 0;
      state.gatePulseTimer = 0;
      // Same pocket interlock as s1_down: stowing with a ball past the gate
      // lifts/spills it, so Q must not be a way around the lock.
      if (state.balls.some((bb) => bb.phase === 'chute' && bb.chuteS > 0.132)) {
        setSimAlert(state, 'Khóa liên động: Còn bóng trong túi máng — xả hết rồi mới thu an toàn!');
        continue;
      }
      state.s1TiltStep = 0;
      if (state.hasFlagLoaded) state.s4FlagStep = 0;
      state.m3Spin = 0;
      setSimAlert(state, 'Thu an toàn: Đã đóng cửa S3, thu máng S1, thu tay cờ & dừng M3.');
    }
  }

  // 3. Smooth S1 Chute Angle Tracking (matches visual servo speed!)
  const targetChuteDeg = S1_CHUTE_ANGLES_DEG[state.s1TiltStep] ?? S1_CHUTE_ANGLES_DEG[0];
  const chuteLambda = targetChuteDeg > state.curChuteAngleDeg ? 6.5 : 10.5;
  state.curChuteAngleDeg = THREE.MathUtils.damp(
    state.curChuteAngleDeg,
    targetChuteDeg,
    chuteLambda,
    dt
  );
  const chuteAtTarget =
    state.s1TiltStep >= 1 && Math.abs(state.curChuteAngleDeg - targetChuteDeg) <= 1.8;

  // 4. Driving Kinematics: Nominal 0.40 m/s, Slow Mode 0.24 m/s (for intake 0.22..0.35 & precision)
  const throttle = matchLockedEnded ? 0 : THREE.MathUtils.clamp(controls.throttle, -1, 1);
  const turn = matchLockedEnded ? 0 : THREE.MathUtils.clamp(controls.turn, -1, 1);
  const maxLinSpeed = controls.slowMode ? 0.24 : 0.40;
  const maxYawSpeed = controls.slowMode ? 0.85 : 1.75;

  const targetLinVel = throttle * maxLinSpeed;
  const targetAngVel = turn * maxYawSpeed;
  const linLambda = Math.abs(throttle) > 0.05 ? 12 : 16;
  const angLambda = Math.abs(turn) > 0.05 ? 14 : 18;

  state.linVel = THREE.MathUtils.damp(state.linVel, targetLinVel, linLambda, dt);
  state.angVel = THREE.MathUtils.damp(state.angVel, targetAngVel, angLambda, dt);
  if (Math.abs(state.linVel) < 0.002) state.linVel = 0;
  if (Math.abs(state.angVel) < 0.002) state.angVel = 0;

  // 10-second match standby interlock (robot must stay still!)
  state.standbyPenaltyCooldown = Math.max(0, state.standbyPenaltyCooldown - dt);
  if (
    state.matchPhase === 'standby10s' &&
    (Math.abs(throttle) > 0.1 || Math.abs(turn) > 0.1) &&
    state.standbyPenaltyCooldown <= 0
  ) {
    state.s02YellowCards++;
    state.standbyPenaltyCooldown = 3.0;
    setSimAlert(state, 'LỖI 10s KHỞI ĐỘNG: Robot di chuyển khi chưa hết 10s (−10 điểm)!');
  }

  // 5. M3 Intake & S3 Discharge Gate Interlocks
  let carriedCount = 0;
  for (let i = 0; i < TOTAL_BALLS; i++) {
    if (state.balls[i].phase !== 'free') carriedCount++;
  }

  if (carriedCount >= 8 && !state.alert8Shown && carriedCount < 10) {
    state.alert8Shown = true;
    setSimAlert(state, `Cảnh báo khay ${carriedCount}/10 bóng: Sắp đầy (giữ 1 màu mỗi lượt)!`);
  } else if (carriedCount < 8) {
    state.alert8Shown = false;
  }

  if (carriedCount >= 10 && !state.alert10Shown) {
    state.alert10Shown = true;
    setSimAlert(state, 'Khay đủ 10/10 bóng — khóa liên động tự chặn hút thêm!');
  } else if (carriedCount < 10) {
    state.alert10Shown = false;
  }

  // Interlock: Step C blocks capturing an 11th ball when carriedCount >= 10, while still allowing M3 to finish feeding balls #8-10 up into the hopper!
  const m3Req = matchLockedEnded ? 0 : controls.intakeDir;
  if (m3Req < 0 && state.beltSlipping) {
    state.beltSlipping = false;
    setSimAlert(state, 'Đảo chiều M3 (U): Đang đẩy bóng kẹt ra khỏi miệng hút!');
  }
  state.m3Spin = m3Req;

  state.gatePulseTimer = Math.max(0, state.gatePulseTimer - dt);
  state.settleWaitTimer = Math.max(0, state.settleWaitTimer - dt);
  state.shakeTimer = Math.max(0, state.shakeTimer - dt);

  const gateReq = !matchLockedEnded && (controls.gateHold || state.gatePulseTimer > 0);
  if (gateReq && !chuteAtTarget) {
    state.s3GateOpen = 0;
    state.gatePulseTimer = 0;
  } else {
    state.s3GateOpen = gateReq ? 1 : 0;
  }

  // 6. S5 Hook & M4 Winch
  const sinYPre = Math.sin(state.yaw);
  const cosYPre = Math.cos(state.yaw);
  const hookDeg = S5_HOOK_ANGLES_DEG[state.s5HookStep] ?? 28;
  const hookRad = THREE.MathUtils.degToRad(hookDeg);
  _hookLocal.set(0, 0.465 + Math.sin(hookRad) * 0.235, -0.1025 + Math.cos(hookRad) * 0.235);
  _hookWorld.set(
    state.x + _hookLocal.z * sinYPre,
    state.y + _hookLocal.y,
    state.z + _hookLocal.z * cosYPre
  );

  let nearestBarIdx = -1;
  let nearestBarT = 0;
  let nearestDist = Infinity;
  let nearestClosestX = 0;
  let nearestClosestZ = 0;

  LADDER_BAR_DEFS.forEach((bar, idx) => {
    _barVec.subVectors(bar.start, bar.end);
    const lenSq = _barVec.lengthSq();
    _ptVec.subVectors(_hookWorld, bar.end);
    const t = THREE.MathUtils.clamp(_ptVec.dot(_barVec) / lenSq, 0, 1);
    const cx = bar.end.x + _barVec.x * t;
    const cz = bar.end.z + _barVec.z * t;
    const d = Math.hypot(_hookWorld.x - cx, _hookWorld.z - cz);
    if (d < nearestDist) {
      nearestDist = d;
      nearestBarIdx = idx;
      nearestBarT = t;
      nearestClosestX = cx;
      nearestClosestZ = cz;
    }
  });

  if (
    !state.hookLatchedOnBar &&
    state.s5HookStep >= 2 &&
    nearestBarIdx >= 0 &&
    nearestDist < 0.14 &&
    Math.abs(_hookWorld.y - 0.65) < 0.085
  ) {
    state.hookLatchedOnBar = true;
    state.hookBarIdx = nearestBarIdx;
    state.hookBarT = nearestBarT;
    state.hookWorldPos.set(nearestClosestX, 0.65, nearestClosestZ);
    setSimAlert(state, 'Móc yên ngựa đã đặt lên xà Ø20! Nhấn 6 (LEO) rồi giữ T kéo tời.');
  }

  if (state.hookLatchedOnBar && state.hookBarIdx >= 0) {
    const bar = LADDER_BAR_DEFS[state.hookBarIdx];
    if (state.y < 0.025) {
      _barVec.subVectors(bar.start, bar.end);
      const lenSq = _barVec.lengthSq();
      const comX = state.x - sinYPre * 0.0185;
      const comZ = state.z - cosYPre * 0.0185;
      _ptVec.set(comX - bar.end.x, 0, comZ - bar.end.z);
      state.hookBarT = THREE.MathUtils.clamp(_ptVec.dot(_barVec) / lenSq, 0, 1);
    }
    state.hookWorldPos.copy(bar.end).lerp(bar.start, state.hookBarT);
    state.hookWorldPos.y = 0.65;
    const comDist = Math.hypot(
      state.x - sinYPre * 0.0185 - state.hookWorldPos.x,
      state.z - cosYPre * 0.0185 - state.hookWorldPos.z
    );
    if (state.y < 0.015 && state.m4WinchSpool < 0.05 && comDist > 0.28) {
      state.hookLatchedOnBar = false;
    }
  }

  const winchDir = matchLockedEnded ? 0 : controls.winchDir;
  state.winchLowering = winchDir < 0;

  if (winchDir > 0) {
    if (!state.hookLatchedOnBar) {
      if (!state.lastAlert) {
        setSimAlert(state, 'Đặt móc yên ngựa lên xà Ø20 (5: GIƠ → ĐẶT) trước khi kéo tời T!');
      }
    } else if (state.s5HookStep > 1) {
      if (!state.lastAlert) {
        setSimAlert(state, 'Khóa liên động: Nhấn 6 đưa S5 về LEO 12° trước khi kéo tời T!');
      }
    } else if (state.m3Spin !== 0 || state.s1TiltStep !== 0) {
      if (!state.lastAlert) {
        setSimAlert(state, 'Khóa liên động: Dừng M3 và thu máng S1 trước khi kéo tời!');
      }
    } else {
      state.m4WinchSpool = THREE.MathUtils.clamp(state.m4WinchSpool + dt * 0.125, 0, 1);
    }
  } else if (winchDir < 0) {
    state.m4WinchSpool = THREE.MathUtils.clamp(state.m4WinchSpool - dt * 0.22, 0, 1);
  }

  const targetY = state.hookLatchedOnBar ? state.m4WinchSpool * 0.076 : 0;
  state.y = THREE.MathUtils.damp(state.y, targetY, 8, dt);

  if (!state.hookLatchedOnBar) {
    state.climbZone = 'none';
  } else if (state.y < 0.028) {
    state.climbZone = 'touch';
  } else if (state.hookBarT >= 0.33) {
    state.climbZone = 'water';
  } else {
    state.climbZone = 'earth';
  }
  if (state.climbZone !== state.prevClimbZone && state.climbZone !== 'none') {
    hooks?.onEffect?.(state.x, 0.02, state.z, state.climbZone === 'water' ? 0x06b6d4 : 0xfacc15);
  }
  state.prevClimbZone = state.climbZone;

  // 7. Robot Arena Movement & Mountain/Fence Collision
  const wheelGrounded = state.y < 0.025;
  const activeLin = wheelGrounded ? state.linVel : 0;
  const activeAng = wheelGrounded ? state.angVel : 0;

  state.yaw += activeAng * dt;
  const sinY = Math.sin(state.yaw);
  const cosY = Math.cos(state.yaw);

  const wallLimit = 1.055;
  let resX = THREE.MathUtils.clamp(state.x + sinY * activeLin * dt, -wallLimit, wallLimit);
  let resZ = THREE.MathUtils.clamp(state.z + cosY * activeLin * dt, -wallLimit, wallLimit);

  if (Math.abs(resX) < 0.38 && resZ < -0.84) {
    if (Math.abs(state.x) >= 0.38) {
      resX = Math.sign(state.x) * 0.38;
    } else {
      resZ = -0.84;
    }
  }

  state.p12Cooldown = Math.max(0, state.p12Cooldown - dt);
  for (const m of state.mountains) {
    const halfX = 0.2075 + 0.132;
    const halfZ = 0.2065 + 0.132;
    const dx = resX - m.cx;
    const dz = resZ - m.cz;
    if (Math.abs(dx) < halfX && Math.abs(dz) < halfZ) {
      const penX = halfX - Math.abs(dx);
      const penZ = halfZ - Math.abs(dz);
      if (penX < penZ) {
        resX = m.cx + Math.sign(dx || 1) * halfX;
      } else {
        resZ = m.cz + Math.sign(dz || 1) * halfZ;
      }
      if (Math.abs(activeLin) > 0.36 && state.p12Cooldown <= 0) {
        state.p12Cooldown = 2.5;
        if (state.p12Warnings === 0) {
          state.p12Warnings = 1;
          setSimAlert(state, 'CẢNH CÁO P12: Chạm mạnh chân núi — dùng Shift chạy chậm!');
        } else {
          state.p12Penalties++;
          setSimAlert(state, 'PHẠT P12 (−5 điểm): Leo/húc chân núi lần 2+!');
        }
      }
    }
  }
  state.x = resX;
  state.z = resZ;

  state.leftWheelAngle += ((activeLin - activeAng * 0.122) * dt) / 0.0325;
  state.rightWheelAngle += ((activeLin + activeAng * 0.122) * dt) / 0.0325;

  // Reach check (500 mm limit)
  const flagDegCur = S4_FLAG_ANGLES_DEG[state.s4FlagStep] ?? 82;
  const flagReachMm =
    state.s4FlagStep >= 1
      ? Math.round(132.5 + 67.5 + 274 * Math.cos(THREE.MathUtils.degToRad(flagDegCur)) + 17)
      : 265;
  // Computed from the live angle (pivot z+110.5, chute 180, tail -132.5), not a
  // hardcoded table. Base 268: EVA nose z+135 / stowed mouth z+135.6, not 265.
  const chuteReachMm = Math.round(
    132.5 + 110.5 + 180 * Math.cos(THREE.MathUtils.degToRad(state.curChuteAngleDeg))
  );
  state.reachMm = Math.max(268, flagReachMm, chuteReachMm);

  if (state.reachMm > 500 && !state.lastAlert) {
    setSimAlert(state, `CẢNH BÁO LUẬT: Vươn ${state.reachMm} mm > giới hạn 500 mm!`);
  }

  state.s02Cooldown = Math.max(0, state.s02Cooldown - dt);
  const reachAheadM = Math.max(0.1325, (state.reachMm - 132.5) / 1000);
  const noseTipX = state.x + sinY * reachAheadM;
  const noseTipZ = state.z + cosY * reachAheadM;
  if ((Math.abs(noseTipX) > 1.2 || Math.abs(noseTipZ) > 1.2) && state.s02Cooldown <= 0) {
    state.s02Cooldown = 3.0;
    state.s02YellowCards++;
    setSimAlert(state, 'THẺ VÀNG S02 (−10 điểm): Cơ cấu vươn ra ngoài rào sân!');
  }

  // 8. Unified Single-Entity Ball Physics (Free -> Intake -> Conveyor -> Hopper -> Chute -> Free)
  const chuteRad = THREE.MathUtils.degToRad(state.curChuteAngleDeg);
  const cosC = Math.cos(chuteRad);
  const sinC = Math.sin(chuteRad);
  const mouthLocalZ = 0.1105 + 0.18 * cosC;
  const mouthLocalY = 0.16 - 0.18 * sinC;
  const chuteWorldX = state.x + sinY * mouthLocalZ;
  const chuteWorldZ = state.z + cosY * mouthLocalZ;
  const chuteWorldY = state.y + mouthLocalY;

  const slopeSin72 = Math.sin(THREE.MathUtils.degToRad(7.2));
  const slopeTan72 = Math.tan(THREE.MathUtils.degToRad(7.2));
  const gateClosed = state.s3GateOpen < 0.5;

  // Step A: Update carried balls ('intake', 'conveyor', 'hopper', 'chute')
  for (let i = 0; i < TOTAL_BALLS; i++) {
    const b = state.balls[i];
    if (b.phase === 'free') continue;

    if (b.phase === 'intake') {
      // Roller nip -> B13 scoop -> conveyor throat (lz ~ 0.114 -> 0.0305)
      if (state.m3Spin > 0.15 && !state.beltSlipping) {
        b.lz -= 0.50 * dt;
        // Cheek lead-in funnels lx gently inside 196 mm conveyor bed (|lx| <= 0.076)
        if (Math.abs(b.lx) > 0.074) {
          b.lx -= Math.sign(b.lx) * 0.42 * dt;
        }
        const tRamp = THREE.MathUtils.clamp((0.064 - b.lz) / (0.064 - 0.022), 0, 1);
        b.ly = 0.0215 + tRamp * 0.0265;
        if (b.lz <= 0.028) {
          // Check if conveyor lower entry pocket is free (no ball overlap!)
          let pocketBlocked = false;
          for (let j = 0; j < TOTAL_BALLS; j++) {
            if (j === i) continue;
            const o = state.balls[j];
            if (o.phase === 'conveyor' && o.convS < 0.042 && Math.abs(o.lx - b.lx) < 0.039) {
              pocketBlocked = true;
              break;
            }
          }
          if (!pocketBlocked) {
            b.phase = 'conveyor';
            b.transferFree = false;
            b.convS = 0.004;
            b.lx = THREE.MathUtils.clamp(b.lx, -0.076, 0.076);
            b.jamWaitTimer = 0;
          } else {
            b.lz = 0.029;
            b.jamWaitTimer += dt;
            if (b.jamWaitTimer > 0.45) {
              state.beltSlipping = true;
              setSimAlert(state, 'Đai tròn trượt: Bóng chen ở cửa băng! Bấm U đảo chiều nhả kẹt.');
            }
          }
        }
      } else if (state.m3Spin < -0.15) {
        b.lz += 0.57 * dt;
        const tRamp = THREE.MathUtils.clamp((0.064 - b.lz) / (0.064 - 0.022), 0, 1);
        b.ly = 0.0215 + tRamp * 0.0265;
        if (b.lz >= 0.116) {
          localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, BALL_RADIUS + 0.002, b.lz, b);
          b.phase = 'free';
          b.vx = sinY * 0.52;
          b.vz = cosY * 0.52;
          b.vy = 0;
        }
      } else {
        // Released Space mid-way! Ball does NOT freeze: gravity rolls it gently forward on scoop
        if (b.lz < 0.064) {
          b.lz += 0.35 * dt;
          const tRamp = THREE.MathUtils.clamp((0.064 - b.lz) / (0.064 - 0.022), 0, 1);
          b.ly = 0.0215 + tRamp * 0.0265;
        } else {
          // Resting on flat Z1.5 scoop; slips out if robot backs away!
          b.lz -= activeLin * dt * 0.35;
          b.ly = 0.0215;
          if (b.lz >= 0.116) {
            localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, BALL_RADIUS + 0.002, b.lz, b);
            b.phase = 'free';
            b.vx = 0;
            b.vz = 0;
            b.vy = 0;
          }
        }
      }
      localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, b.ly, b.lz, b);
    } else if (b.phase === 'conveyor') {
      if (b.transferFree) {
        // Ballistic from paddle release, then 14 deg catching chute, curtain, hopper.
        b.lvy -= 9.81 * dt;
        b.lz += b.lvz * dt;
        b.ly += b.lvy * dt;
        const chuteY = CHUTE_LIP.y - CHUTE_TAN * (b.lz - CHUTE_LIP.z) + 0.0206; // centre on chute
        if (b.lz >= CHUTE_LIP.z && b.lz <= CHUTE_END_Z && b.ly <= chuteY) {
          b.ly = chuteY; // lands ~z-29.6 y254.0 in the numeric model (+2.7 mm margin)
          b.lvz += (5 / 7) * 9.81 * Math.sin((14 * Math.PI) / 180) * Math.cos((14 * Math.PI) / 180) * dt;
          b.lvy = -CHUTE_TAN * b.lvz;
        }
        if (b.lz >= CHUTE_END_Z) {
          b.lvz = Math.min(b.lvz, 0.14); // silicone curtain brakes the ball (unmeasured)
          b.phase = 'hopper'; // gravity drop + stored-ball collisions take over
          b.transferFree = false;
        }
      } else if (state.m3Spin > 0.15 && !state.beltSlipping) {
        b.convS += CONVEYOR_SPEED_MPS * dt; // 0.200 m/s
      } else if (state.m3Spin < -0.15) {
        b.convS -= CONVEYOR_SPEED_MPS * dt; // U reverse also un-jams a ball held in the comb
        if (b.convS < 0) {
          b.phase = 'intake';
          b.lz = 0.038;
          b.ly = 0.044;
          localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, b.ly, b.lz, b);
          continue;
        }
      }
      // Motor off mid-bed/mid-comb: ball stays in the paddle pocket / held in the
      // deflector (real behaviour; do not force M3 harder if the prototype jams).
      if (!b.transferFree && b.phase === 'conveyor') {
        if (b.convS <= DEFL_CONTACT_S) {
          b.ly = CONVEYOR_LOW_POS.y + CONV_DIR.y * b.convS + CONV_NORMAL.y * 0.021;
          b.lz = CONVEYOR_LOW_POS.z + CONV_DIR.z * b.convS + CONV_NORMAL.z * 0.021;
        } else if (b.convS < DEFL_RELEASE_S) {
          // Centre constrained 20 mm from the straight EVA face: z-57.7 y230.9 -> z-34.7 y259.9
          const u = (b.convS - DEFL_CONTACT_S) / (DEFL_RELEASE_S - DEFL_CONTACT_S);
          b.lz = THREE.MathUtils.lerp(-0.0577, -0.0347, u);
          b.ly = THREE.MathUtils.lerp(0.2309, 0.2599, u);
        } else {
          b.transferFree = true;
          b.lz = -0.0347;
          b.ly = 0.2599;
          b.lvz = 0.193; // toward nose, numeric model
          b.lvy = -0.096;
          b.lvx = 0;
        }
      }
      localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, b.ly, b.lz, b);
    } else if (b.phase === 'hopper') {
      // Smooth 7.2° PET hopper floor & funnel into 96 mm throat
      const floorY = 0.171 + (0.043 - b.lz) * slopeTan72 + BALL_RADIUS;
      b.lvy -= 9.81 * dt;
      b.lvz += 9.81 * slopeSin72 * dt; // 7.2° gravity roll toward nose!

      b.lx += b.lvx * dt;
      b.ly += b.lvy * dt;
      b.lz += b.lvz * dt;

      // Smooth PET damping
      const hopDamp = Math.exp(-2.8 * dt);
      b.lvx *= hopDamp;
      b.lvz *= hopDamp;

      if (b.ly <= floorY) {
        b.ly = floorY;
        if (b.lvy < -0.25) b.lvy = -b.lvy * 0.28; // PET absorbs ping-pong bounce!
        else b.lvy = 0;
      }

      // 19/12 floor z0..+108, B19 back plate n+47 (stored centres n>=67, rear row z+16)
      if (b.lz < 0.012) {
        b.lz = 0.012;
        if (b.lvz < 0) b.lvz = -b.lvz * 0.25;
      }

      // Side walls & Asymmetric 30°/45° funnel narrowing smoothly to ±0.048 (center ±0.028) at lz=+0.108
      // Real funnel: walls x+-115 at z+6 -> +-48 at z+80, throat +-48 (centre +-28)
      const wallX =
        b.lz <= 0.006 ? 0.115 : b.lz >= 0.08 ? 0.048 : 0.115 - ((b.lz - 0.006) / 0.074) * 0.067;
      const maxLatCenter = wallX - BALL_RADIUS;
      if (Math.abs(b.lx) > maxLatCenter) {
        const sgn = Math.sign(b.lx);
        b.lx = sgn * maxLatCenter;
        b.lvx = -sgn * Math.max(0.02, Math.abs(b.lvx) * 0.2);
      }

      // B18 divider really z+76..+108 (nose z+76), half-width 0.004 + R 0.020
      if (b.lz >= 0.070 && b.lz <= 0.108 && Math.abs(b.lx) < 0.024) {
        const pushX = b.lx >= 0 ? 0.024 : -0.024;
        b.lx = pushX;
        b.lvx = Math.sign(pushX) * 0.08;
      }

      // Front barrier at hopper throat (lz = 0.1105): closed if chute stowed (s1=0 or angle < 0°)
      const chuteOpenToHopper = state.s1TiltStep >= 1 && state.curChuteAngleDeg > 0;
      if (!chuteOpenToHopper) {
        if (b.lz > 0.088) {
          b.lz = 0.088;
          if (b.lvz > 0) b.lvz = 0;
        }
      } else if (b.lz >= 0.106) {
        b.phase = 'chute';
        b.chuteS = Math.max(0.005, b.lz - 0.1105);
        b.lx = THREE.MathUtils.clamp(b.lx, -0.028, 0.028);
        b.lvz = Math.max(0.04, b.lvz);
      }
      localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, b.ly, b.lz, b);
    } else if (b.phase === 'chute') {
      // Rolling down 180 mm smooth PET chute tilted at state.curChuteAngleDeg
      if (state.s1TiltStep === 0 && b.chuteS <= 0.145) {
        // Retracting chute tilts back up -> balls roll back into hopper
        b.chuteS -= 0.65 * dt;
        if (b.chuteS < 0) {
          b.phase = 'hopper';
          b.lz = 0.104;
          b.ly = 0.163 + BALL_RADIUS;
          b.lvz = -0.15;
        }
      } else {
        // Newtonian inclined sphere rolling + smooth PET slip (0.65 factor -> exact 0.27/0.45/0.58/0.59 m/s!)
        const aChute = 0.65 * 9.81 * Math.max(0, sinC - 0.02 * cosC);
        b.lvz += aChute * dt;
        b.lvz *= Math.exp(-0.35 * dt);
        b.chuteS += b.lvz * dt;
        b.lx += b.lvx * dt;
        b.lvx *= Math.exp(-3.0 * dt);
        b.lx = THREE.MathUtils.clamp(b.lx, -0.028, 0.028);

        // S3 Gate at s = 0.132 (48 mm pocket -> ball centres stop at s = 0.112;
        // was stale s160/140). Balls already past the gate stay in the pocket.
        if (gateClosed && b.chuteS < 0.132 && b.chuteS >= 0.112) {
          b.chuteS = 0.112;
          b.lvz = 0;
        }
      }

      // Compute exact 3D position on tilted 180 mm chute floor (pivot y=0.16, z=0.1105)
      b.lz = 0.1105 + b.chuteS * cosC + BALL_RADIUS * sinC;
      b.ly = 0.160 - b.chuteS * sinC + BALL_RADIUS * cosC;
      localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, b.ly, b.lz, b);

      // Exit mouth at s >= 0.180 m!
      if (b.chuteS >= 0.180) {
        b.phase = 'free';
        b.chutePlacedTimer = 1.4;
        const vOut = Math.max(0.18, b.lvz);
        b.vx = sinY * cosC * vOut + cosY * b.lvx * 0.35;
        b.vz = cosY * cosC * vOut - sinY * b.lvx * 0.35;
        b.vy = -sinC * vOut * 0.52;
        state.settleWaitTimer = 0.85;
        hooks?.onEffect?.(
          chuteWorldX,
          Math.max(0.01, chuteWorldY - 0.015),
          chuteWorldZ,
          b.color === 'orange' ? 0xfb923c : 0x38bdf8
        );
      }
    }
  }

  // Step B: Pairwise non-overlapping collision inside Hopper & Chute & Conveyor!
  const internalBalls: BallEntity[] = [];
  for (let i = 0; i < TOTAL_BALLS; i++) {
    const b = state.balls[i];
    if (b.phase === 'hopper' || b.phase === 'chute' || b.phase === 'conveyor') {
      internalBalls.push(b);
    }
  }
  for (let i = 0; i < internalBalls.length; i++) {
    const a = internalBalls[i];
    for (let j = i + 1; j < internalBalls.length; j++) {
      const c = internalBalls[j];
      if (a.phase === 'conveyor' && c.phase === 'conveyor') {
        const ds = a.convS - c.convS;
        const dx = a.lx - c.lx;
        const d = Math.hypot(dx, ds);
        if (d > 0.0005 && d < 0.0395) {
          const ov = (0.0395 - d) * 0.5;
          const nx = dx / d;
          const ns = ds / d;
          a.lx = THREE.MathUtils.clamp(a.lx + nx * ov, -0.076, 0.076);
          c.lx = THREE.MathUtils.clamp(c.lx - nx * ov, -0.076, 0.076);
          a.convS = Math.max(0, a.convS + ns * ov);
          c.convS = Math.max(0, c.convS - ns * ov);
        }
        continue;
      }
      if ((a.phase === 'hopper' || a.phase === 'chute') && (c.phase === 'hopper' || c.phase === 'chute')) {
        const dx = a.lx - c.lx;
        const dz = a.lz - c.lz;
        const d = Math.hypot(dx, dz);
        if (d > 0.0005 && d < 0.0395) {
          const nx = dx / d;
          const nz = dz / d;
          const ov = (0.0395 - d) * 0.5;
          a.lx += nx * ov;
          c.lx -= nx * ov;
          if (a.phase === 'hopper') a.lz += nz * ov;
          else a.chuteS += nz * ov;
          if (c.phase === 'hopper') c.lz -= nz * ov;
          else c.chuteS -= nz * ov;

          // Velocity transfer along collision normal (so rear balls push front balls gently)
          const rvx = a.lvx - c.lvx;
          const rvz = a.lvz - c.lvz;
          const vn = rvx * nx + rvz * nz;
          if (vn < 0) {
            const imp = -vn * 0.55;
            a.lvx += nx * imp;
            a.lvz += nz * imp;
            c.lvx -= nx * imp;
            c.lvz -= nz * imp;
          }
        }
      }
    }
  }

  // Re-clamp internal balls against walls & sync world coords after collision pass
  for (const b of internalBalls) {
    if (b.phase === 'chute') {
      b.lx = THREE.MathUtils.clamp(b.lx, -0.028, 0.028);
      if (gateClosed && b.chuteS < 0.132 && b.chuteS > 0.112) b.chuteS = 0.112;
      b.lz = 0.1105 + b.chuteS * cosC + BALL_RADIUS * sinC;
      b.ly = 0.160 - b.chuteS * sinC + BALL_RADIUS * cosC;
    } else if (b.phase === 'hopper') {
      const wallX2 =
        b.lz <= 0.006 ? 0.115 : b.lz >= 0.08 ? 0.048 : 0.115 - ((b.lz - 0.006) / 0.074) * 0.067;
      const maxLat = wallX2 - BALL_RADIUS;
      b.lx = THREE.MathUtils.clamp(b.lx, -maxLat, maxLat);
      if (b.lz < 0.012) b.lz = 0.012; // floor z0, B19 back plate
      const chuteOpenToHopper = state.s1TiltStep >= 1 && state.curChuteAngleDeg > 0;
      if (!chuteOpenToHopper && b.lz > 0.088) b.lz = 0.088;
    }
    localToWorld(state.x, state.y, state.z, sinY, cosY, b.lx, b.ly, b.lz, b);
  }

  // Step C: Update all FREE balls (gravity, fence, mountains, true U-chassis + Ø60 roller contact!)
  gridHeads.fill(-1);
  for (let i = 0; i < TOTAL_BALLS; i++) {
    const b = state.balls[i];
    if (b.phase !== 'free') continue;
    if (b.chutePlacedTimer > 0) b.chutePlacedTimer = Math.max(0, b.chutePlacedTimer - dt);

    const prevX = b.x;
    const prevZ = b.z;
    const prevY = b.y;

    b.vy -= 9.81 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;

    const onFloor = b.y <= BALL_RADIUS + 0.004;
    const damp = Math.exp(-(onFloor ? 2.6 : 0.4) * dt);
    b.vx *= damp;
    b.vz *= damp;

    // Perimeter Fence
    const limit = 1.18;
    if (b.x < -limit) { b.x = -limit; b.vx = Math.abs(b.vx) * 0.72; }
    if (b.x > limit) { b.x = limit; b.vx = -Math.abs(b.vx) * 0.72; }
    if (b.z < -limit) { b.z = -limit; b.vz = Math.abs(b.vz) * 0.72; }
    if (b.z > limit) { b.z = limit; b.vz = -Math.abs(b.vz) * 0.72; }
    if (Math.abs(b.x) < 0.265 && b.z < -0.95) {
      b.z = -0.95;
      b.vz = Math.abs(b.vz) * 0.65;
    }

    // Chute Mouth & B17 Silicone Skirt Collision (48 mm pocket when stopped; sweeps if driven forward/sideways)
    if (state.s1TiltStep >= 1) {
      const dxMouth = b.x - chuteWorldX;
      const dzMouth = b.z - chuteWorldZ;
      const fwdOffset = dxMouth * sinY + dzMouth * cosY;
      const latOffset = dxMouth * cosY - dzMouth * sinY;
      if (
        Math.abs(latOffset) < 0.052 &&
        Math.abs(fwdOffset) < 0.024 &&
        b.y >= chuteWorldY - 0.022 &&
        b.y <= chuteWorldY + 0.032
      ) {
        if (b.chutePlacedTimer > 0) {
          // Ball just exited chute: ONLY catch backward rebound off mountain tier wall via B17 silicone skirt!
          const vAlongFwd = b.vx * sinY + b.vz * cosY;
          if (fwdOffset < 0.012 && vAlongFwd < -0.015) {
            b.x = chuteWorldX + sinY * 0.014 + cosY * latOffset;
            b.z = chuteWorldZ + cosY * 0.014 - sinY * latOffset;
            b.vx *= 0.25;
            b.vz *= 0.25;
          }
        } else if (Math.abs(fwdOffset) < 0.018 && activeLin >= -0.02) {
          const pushSign = fwdOffset >= 0 ? 1 : -1;
          b.x += sinY * pushSign * 0.012;
          b.z += cosY * pushSign * 0.012;
          const nx = sinY * pushSign;
          const nz = cosY * pushSign;
          const vn = b.vx * nx + b.vz * nz;
          const targetV = Math.max(0.14, activeLin * 1.05);
          if (vn < targetV) {
            b.vx += nx * (targetV - vn);
            b.vz += nz * (targetV - vn);
          }
        }
      }
    }

    // Mountain Tier Collisions (hard vertical risers + true R2 29 mm shelf stability)
    const mInfo = getMountainAt(state.mountains, b.x, b.z);
    const surfaceY = mInfo.topY + BALL_RADIUS;

    if (b.y <= surfaceY) {
      // Only land on top of a tier if ball actually came from above/near top surface (never teleport up 15mm+ risers!)
      if (mInfo.idx !== -1 && mInfo.tier > 0 && prevY < surfaceY - 0.008) {
        const m = state.mountains[mInfo.idx];
        const tierHalfX =
          mInfo.topY > 0.15 ? 0.0745 : mInfo.tier === 3 ? 0.123 : mInfo.tier === 2 ? 0.152 : 0.2075;
        const tierHalfZ =
          mInfo.topY > 0.15 ? 0.071 : mInfo.tier === 3 ? 0.125 : mInfo.tier === 2 ? 0.151 : 0.2065;
        const dx = b.x - m.cx;
        const dz = b.z - m.cz;
        const standoff = BALL_RADIUS * 0.70; // 14 mm keeps floor balls outside R1 AND keeps R2 balls inside 26 mm shelf!
        const penX = tierHalfX + standoff - Math.abs(dx);
        const penZ = tierHalfZ + standoff - Math.abs(dz);
        if (penX < penZ) {
          const sx = Math.sign(dx || prevX - m.cx || 1);
          b.x = m.cx + sx * (tierHalfX + standoff);
          b.vx = sx * Math.abs(b.vx) * 0.14;
          b.vz *= 0.65;
        } else {
          const sz = Math.sign(dz || prevZ - m.cz || 1);
          b.z = m.cz + sz * (tierHalfZ + standoff);
          b.vz = sz * Math.abs(b.vz) * 0.14;
          b.vx *= 0.65;
        }
        b.y = Math.max(prevY, BALL_RADIUS);
      } else {
        b.y = surfaceY;
        if (mInfo.idx !== -1 && mInfo.tier > 0) {
          if (b.vy < -0.45) b.vy = -b.vy * 0.42;
          else if (b.vy < -0.15) b.vy = -b.vy * 0.22;
          else b.vy = 0;
          b.vx *= Math.exp(-11.5 * dt);
          b.vz *= Math.exp(-11.5 * dt);

          // R2 shelf stability: only tips off if CoM overhangs outer rim (edgeDist <= 0.002 m!)
          if (mInfo.tier === 2 && mInfo.edgeDist <= 0.002) {
            const m = state.mountains[mInfo.idx];
            const dx = b.x - m.cx;
            const dz = b.z - m.cz;
            if (Math.abs(dx) > Math.abs(dz)) b.vx += Math.sign(dx) * 0.22;
            else b.vz += Math.sign(dz) * 0.22;
          }
        } else {
          if (b.vy < -0.22) b.vy = -b.vy * 0.52;
          else b.vy = 0;
        }
      }
    }

    // TRUE U-CHASSIS + Ø60 ROLLER CONTACT (NO invisible front wall, NO magnet suction!)
    if (state.y < 0.04 && b.y < 0.095) {
      const clampOutVel = (nx: number, nz: number, targetV: number) => {
        const vn = b.vx * nx + b.vz * nz;
        if (vn < targetV) {
          const dv = targetV - vn;
          b.vx += nx * dv;
          b.vz += nz * dv;
        }
      };

      const dxR = b.x - state.x;
      const dzR = b.z - state.z;
      const lz = dxR * sinY + dzR * cosY; // +lz = nose (+0.1325), -lz = rear (-0.1325)
      const lx = dxR * cosY - dzR * sinY; // +lx = left (+0.1375), -lx = right (-0.1375)
      const ly = b.y - state.y;

      // 1. Solid Rear/Mid Body Box (lz ∈ [-0.1525, 0.052], |lx| <= 0.1575)
      if (lz > -0.1525 && lz < 0.052 && Math.abs(lx) < 0.1575) {
        const penLat = 0.1575 - Math.abs(lx);
        const penBack = lz - (-0.1525);
        const penFront = 0.052 - lz;
        if (Math.abs(lx) < 0.118 && penFront < penLat && penFront < penBack) {
          // Push forward toward U-mouth
          const push = penFront + 0.001;
          b.x += sinY * push;
          b.z += cosY * push;
          clampOutVel(sinY, cosY, Math.max(0.12, activeLin * 1.08));
        } else if (penLat < penBack) {
          const sgn = Math.sign(lx || 1);
          const pushL = sgn * (penLat + 0.001);
          b.x += cosY * pushL;
          b.z -= sinY * pushL;
          clampOutVel(cosY * sgn, -sinY * sgn, 0.16 + Math.abs(activeAng) * 0.14);
        } else {
          const pushB = penBack + 0.001;
          b.x -= sinY * pushB;
          b.z -= cosY * pushB;
          clampOutVel(-sinY, -cosY, Math.max(0.12, -activeLin * 1.08));
        }
      }

      // 2. Two Front U-Rails & EVA Nose Corners (0.119 <= |lx| <= 0.1375, lz ∈ [0.032, 0.1325])
      if (lz >= 0.032 && lz <= 0.1525 && Math.abs(lx) >= 0.099 && Math.abs(lx) < 0.1575) {
        const absLx = Math.abs(lx);
        const sgnX = Math.sign(lx || 1);
        if (absLx >= 0.121 && lz >= 0.128) {
          // Front flat EVA corner bumper
          const pushFwd = 0.1525 - lz + 0.001;
          b.x += sinY * pushFwd;
          b.z += cosY * pushFwd;
          clampOutVel(sinY, cosY, Math.max(0.12, activeLin * 1.08));
        } else if (absLx < 0.121 && lz >= 0.100) {
          // Beveled inner cheek guide (má dẫn): deflects off-center ball geometrically inward!
          const cheekCenter = 0.118 - (0.1325 - lz) * 0.18;
          if (absLx > cheekCenter - 0.020) {
            const ov = absLx - (cheekCenter - 0.020);
            b.x -= cosY * sgnX * ov;
            b.z += sinY * sgnX * ov;
            clampOutVel(-cosY * sgnX, sinY * sgnX, 0.18);
          }
        } else if (absLx >= 0.126) {
          // Outer side rail hit from outside
          const ov = 0.1575 - absLx + 0.001;
          b.x += cosY * sgnX * ov;
          b.z -= sinY * sgnX * ov;
          clampOutVel(cosY * sgnX, -sinY * sgnX, 0.16 + Math.abs(activeAng) * 0.14);
        } else if (absLx > 0.099 && absLx < 0.119) {
          // Inner U-arm wall keeps balls inside mouth (|lx| <= 0.099)
          const ov = absLx - 0.099;
          b.x -= cosY * sgnX * ov;
          b.z += sinY * sgnX * ov;
        }
      }

      // 3. Physical Ø60 Roller Contact (axis lz=0.0945, ly=0.066, R=0.030 + R_ball=0.020 = 0.050)
      const dxR2 = b.x - state.x;
      const dzR2 = b.z - state.z;
      const lz2 = dxR2 * sinY + dzR2 * cosY;
      const lx2 = dxR2 * cosY - dzR2 * sinY;
      const ly2 = b.y - state.y;

      const dRoller = Math.hypot(lz2 - 0.0945, ly2 - 0.066);
      if (dRoller <= 0.051 && Math.abs(lx2) <= 0.118 && lz2 >= 0.050) {
        if (state.m3Spin > 0.15 && !state.beltSlipping && carriedCount < 10) {
          // Check if roller nip has crowding at this lx
          let crowded = false;
          for (let j = 0; j < TOTAL_BALLS; j++) {
            const o = state.balls[j];
            if (o.phase === 'intake' && Math.abs(o.lx - lx2) < 0.039 && Math.abs(o.lz - lz2) < 0.039) {
              crowded = true;
              break;
            }
          }
          if (!crowded) {
            b.phase = 'intake';
            b.lx = THREE.MathUtils.clamp(lx2, -0.105, 0.105);
            b.ly = Math.max(0.0215, ly2);
            b.lz = lz2;
            b.lvx = 0;
            b.lvy = 0;
            b.lvz = 0;
            b.jamWaitTimer = 0;
            carriedCount++;
            hooks?.onEffect?.(
              state.x + sinY * 0.095,
              0.014,
              state.z + cosY * 0.095,
              b.color === 'orange' ? 0xf97316 : 0x38bdf8
            );
            continue;
          } else {
            // Crowded ball physically bounces slightly forward/sideways instead of overlapping!
            const pushOut = 0.052 - dRoller + 0.002;
            b.x += sinY * pushOut;
            b.z += cosY * pushOut;
            clampOutVel(sinY, cosY, Math.max(0.16, activeLin * 1.05));
          }
        } else if (state.m3Spin < -0.15) {
          // Reverse M3 pushes balls cleanly out the front mouth
          const pushOut = 0.052 - dRoller + 0.002;
          b.x += sinY * pushOut;
          b.z += cosY * pushOut;
          clampOutVel(sinY, cosY, 0.52);
        } else {
          // M3 OFF or hopper FULL (10/10): Passive physical roller bump inside U-mouth!
          const nxL = (lz2 - 0.0945) / (dRoller || 1);
          const pushFwd = Math.max(0.002, (0.051 - dRoller) * Math.max(0.4, nxL));
          b.x += sinY * pushFwd;
          b.z += cosY * pushFwd;
          clampOutVel(sinY, cosY, Math.max(0.08, activeLin * 1.05));
        }
      }
    }

    // Insert free ball into 48x48 spatial grid
    const gx = THREE.MathUtils.clamp(Math.floor((b.x + 1.2) / CELL_SIZE), 0, GRID_N - 1);
    const gz = THREE.MathUtils.clamp(Math.floor((b.z + 1.2) / CELL_SIZE), 0, GRID_N - 1);
    const cell = gz * GRID_N + gx;
    gridNext[i] = gridHeads[cell];
    gridHeads[cell] = i;
  }

  // Step D: O(N) Free-Ball <-> Free-Ball Collision Resolution (prevents balls overlapping anywhere!)
  for (let i = 0; i < TOTAL_BALLS; i++) {
    const b = state.balls[i];
    if (b.phase !== 'free') continue;
    const gx = THREE.MathUtils.clamp(Math.floor((b.x + 1.2) / CELL_SIZE), 0, GRID_N - 1);
    const gz = THREE.MathUtils.clamp(Math.floor((b.z + 1.2) / CELL_SIZE), 0, GRID_N - 1);

    for (let dz = -1; dz <= 1; dz++) {
      const nzCell = gz + dz;
      if (nzCell < 0 || nzCell >= GRID_N) continue;
      for (let dx = -1; dx <= 1; dx++) {
        const nxCell = gx + dx;
        if (nxCell < 0 || nxCell >= GRID_N) continue;
        let j = gridHeads[nzCell * GRID_N + nxCell];
        while (j !== -1) {
          if (j > i) {
            const o = state.balls[j];
            if (Math.abs(o.y - b.y) < 0.036) {
              const rx = b.x - o.x;
              const rz = b.z - o.z;
              const d = Math.hypot(rx, rz);
              if (d > 0.0004 && d < 0.0395) {
                const nx = rx / d;
                const nz = rz / d;
                const ov = (0.0395 - d) * 0.5;
                b.x += nx * ov;
                b.z += nz * ov;
                o.x -= nx * ov;
                o.z -= nz * ov;
                const relVx = b.vx - o.vx;
                const relVz = b.vz - o.vz;
                const vn = relVx * nx + relVz * nz;
                if (vn < 0) {
                  const imp = -vn * 0.72;
                  b.vx += nx * imp;
                  b.vz += nz * imp;
                  o.vx -= nx * imp;
                  o.vz -= nz * imp;
                }
              }
            }
          }
          j = gridNext[j];
        }
      }
    }
  }

  // Step E: Compute Official Score & Reset Mountain Counts
  state.mountains.forEach((m) => {
    m.r1Count = 0;
    m.r2Count = 0;
    m.r3Count = 0;
    m.wrongCount = 0;
  });

  let orangeInFire = 0;
  let blueR1 = 0;
  let blueR2 = 0;
  let blueR3 = 0;
  let wrongBalls = 0;

  for (let i = 0; i < TOTAL_BALLS; i++) {
    const b = state.balls[i];
    if (b.phase !== 'free') {
      b.mountainIdx = -1;
      b.restingTier = 0;
      continue;
    }

    const finalM = getMountainAt(state.mountains, b.x, b.z);
    b.mountainIdx = finalM.idx;
    b.restingTier = finalM.tier;

    const inFireZone =
      b.y < 0.05 && b.z <= -0.6 && b.z >= -1.2 && (b.x <= -0.6 || b.x >= 0.6);

    if (inFireZone) {
      if (b.color === 'orange') orangeInFire++;
      else wrongBalls++;
    } else if (finalM.idx !== -1 && finalM.tier > 0 && b.y >= finalM.topY + BALL_RADIUS - 0.008) {
      const m = state.mountains[finalM.idx];
      if (b.color === 'blue') {
        if (finalM.tier === 1) { blueR1++; m.r1Count++; }
        else if (finalM.tier === 2) { blueR2++; m.r2Count++; }
        else if (finalM.tier === 3) { blueR3++; m.r3Count++; }
      } else {
        wrongBalls++;
        m.wrongCount++;
      }
    }
  }

  let flagsStandard = 0;
  let flagsFull3Tiers = 0;
  for (const m of state.mountains) {
    if (m.hasFlag) {
      if (m.r1Count > 0 && m.r2Count > 0 && m.r3Count > 0) {
        flagsFull3Tiers++;
      } else {
        flagsStandard++;
      }
    }
  }

  const missionPoints =
    orangeInFire * 5 +
    blueR1 * 5 +
    blueR2 * 10 +
    blueR3 * 15 +
    flagsStandard * 20 +
    flagsFull3Tiers * 40 -
    wrongBalls * 3;

  const climbBonusK =
    state.climbZone === 'water'
      ? 0.2
      : state.climbZone === 'earth'
        ? 0.1
        : state.climbZone === 'touch'
          ? 0.05
          : 0;
  const multiplierK = Number((1 + climbBonusK).toFixed(2));
  const prePenalty = Math.ceil(missionPoints * multiplierK);
  const finalScore = prePenalty - state.p12Penalties * 5 - state.s02YellowCards * 10;

  state.score = {
    orangeInFire,
    blueR1,
    blueR2,
    blueR3,
    flagsStandard,
    flagsFull3Tiers,
    wrongBalls,
    missionPoints,
    climbZone: state.climbZone,
    climbBonusK,
    multiplierK,
    p12Warnings: state.p12Warnings,
    p12Penalties: state.p12Penalties,
    s02YellowCards: state.s02YellowCards,
    finalScore,
  };
}
