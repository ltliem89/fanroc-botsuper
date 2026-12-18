import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';
import { S1_CHUTE_ANGLES_DEG } from './robotHG1';

export type BallColor = 'orange' | 'blue';
export type ClimbZone = 'none' | 'touch' | 'earth' | 'water';

export interface MountainInfo {
  id: string;
  cx: number;
  cz: number;
  hasFlag: boolean;
  flagMesh: THREE.Group;
  r1Count: number;
  r2Count: number;
  r3Count: number;
  wrongCount: number;
}

export interface LadderBarInfo {
  id: 'west' | 'east';
  start: THREE.Vector3; // Dispenser side (Nước)
  end: THREE.Vector3;   // Fence side (Đất)
  dir: THREE.Vector3;
  length: number;
  earthBoundaryT: number;
}

export interface BallSim {
  active: boolean;
  color: BallColor;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  restingTier: 0 | 1 | 2 | 3;
  mountainIdx: number;
  chutePlacedTimer: number;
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

export interface EjectEventResult {
  ejected: boolean;
  color: BallColor | null;
}

export interface FanrocArena {
  root: THREE.Group;
  studioFloor: THREE.Mesh;
  mountains: MountainInfo[];
  ladderBars: LadderBarInfo[];
  balls: BallSim[];
  ballInstancedMesh: THREE.InstancedMesh;
  spawnEffect: (x: number, y: number, z: number, colorHex: number) => void;
  resetMatchBalls: (scatterMode: 'dispenser' | 'ready') => void;
  dropBallAtIntake: (
    color: BallColor,
    robotX: number,
    robotY: number,
    robotZ: number,
    robotYaw: number
  ) => void;
  updateBallsAndScore: (
    dt: number,
    robotX: number,
    robotY: number,
    robotZ: number,
    robotYaw: number,
    m3Spin: number,
    s1Step: number,
    s3GateOpen: number,
    carriedBalls: BallColor[],
    climbZone: ClimbZone,
    p12Warnings: number,
    p12Penalties: number,
    s02YellowCards: number,
    hopperJammed: boolean,
    onBallEjected?: (color: BallColor) => void,
    transitCount?: number,
    onBallCaptured?: (color: BallColor) => void
  ) => MatchScoreSnapshot;
  tryPlantFlagOnNearestMountain: (tipX: number, tipY: number, tipZ: number) => boolean;
  getMountainAt: (x: number, z: number) => { idx: number; tier: 0 | 1 | 2 | 3; topY: number; edgeDist: number };
  dispose: () => void;
}

const BALL_RADIUS = 0.02; // Ø40 mm
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);

function createDriverZoneTexture(label: string, borderHex: string, bgHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 182);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 256, 108);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFanrocArena(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): FanrocArena {
  const root = new THREE.Group();
  root.name = 'FANROC_Arena_2026';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const extraTextures: THREE.Texture[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Surrounding Workshop Floor
  const workshopGeo = trackGeo(new THREE.PlaneGeometry(18, 18));
  workshopGeo.rotateX(-Math.PI / 2);
  const workshopMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.workshopFloorColor,
      roughness: 0.85,
      metalness: 0.08,
    })
  );
  const studioFloor = new THREE.Mesh(workshopGeo, workshopMat);
  studioFloor.position.y = -0.01;
  studioFloor.receiveShadow = true;
  root.add(studioFloor);

  // 2.4m x 2.4m EVA Arena Mat
  const matGeo = trackGeo(new THREE.BoxGeometry(2.4, 0.016, 2.4));
  const matMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.arenaMatColor,
      roughness: 0.78,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const arenaMat = new THREE.Mesh(matGeo, matMaterial);
  arenaMat.position.set(0, -0.008, 0);
  arenaMat.receiveShadow = true;
  root.add(arenaMat);

  // Khu Điều Khiển outside South Fence
  const redDriverTex = createDriverZoneTexture('KHU ĐIỀU KHIỂN ĐỎ', '#f87171', '#3b151c');
  const blueDriverTex = createDriverZoneTexture('KHU ĐIỀU KHIỂN XANH', '#60a5fa', '#142b47');
  extraTextures.push(redDriverTex, blueDriverTex);

  const driverGeo = trackGeo(new THREE.PlaneGeometry(0.88, 0.34));
  driverGeo.rotateX(-Math.PI / 2);
  const driverRed = new THREE.Mesh(
    driverGeo,
    trackMat(
      new THREE.MeshStandardMaterial({
        map: redDriverTex,
        roughness: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    )
  );
  driverRed.position.set(-0.55, -0.007, 1.44);
  driverRed.receiveShadow = true;

  const driverBlue = new THREE.Mesh(
    driverGeo,
    trackMat(
      new THREE.MeshStandardMaterial({
        map: blueDriverTex,
        roughness: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    )
  );
  driverBlue.position.set(0.55, -0.007, 1.44);
  driverBlue.receiveShadow = true;
  root.add(driverRed, driverBlue);

  // Perimeter Fence (300 mm high)
  const aluMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      metalness: 0.84,
      roughness: 0.28,
    })
  );
  const fenceGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.16 : 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const wallLongGeo = trackGeo(new THREE.BoxGeometry(2.42, 0.3, 0.008));
  const wallN = new THREE.Mesh(wallLongGeo, fenceGlassMat);
  wallN.position.set(0, 0.15, -1.204);
  wallN.renderOrder = 2;
  const wallS = new THREE.Mesh(wallLongGeo, fenceGlassMat);
  wallS.position.set(0, 0.15, 1.204);
  wallS.renderOrder = 2;

  const wallSideGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.3, 2.42));
  const wallW = new THREE.Mesh(wallSideGeo, fenceGlassMat);
  wallW.position.set(-1.204, 0.15, 0);
  wallW.renderOrder = 2;
  const wallE = new THREE.Mesh(wallSideGeo, fenceGlassMat);
  wallE.position.set(1.204, 0.15, 0);
  wallE.renderOrder = 2;

  const rimLongGeo = trackGeo(new THREE.BoxGeometry(2.44, 0.014, 0.016));
  const rimN = new THREE.Mesh(rimLongGeo, aluMat);
  rimN.position.set(0, 0.3, -1.204);
  const rimS = new THREE.Mesh(rimLongGeo, aluMat);
  rimS.position.set(0, 0.3, 1.204);
  const rimSideGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.014, 2.44));
  const rimW = new THREE.Mesh(rimSideGeo, aluMat);
  rimW.position.set(-1.204, 0.3, 0);
  const rimE = new THREE.Mesh(rimSideGeo, aluMat);
  rimE.position.set(1.204, 0.3, 0);

  root.add(wallN, wallS, wallW, wallE, rimN, rimS, rimW, rimE);

  const postGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.315, 0.026));
  [
    [-1.2, -1.2],
    [1.2, -1.2],
    [-1.2, 1.2],
    [1.2, 1.2],
    [0, -1.2],
    [0, 1.2],
    [-1.2, 0],
    [1.2, 0],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, aluMat);
    post.position.set(px, 0.157, pz);
    post.castShadow = true;
    root.add(post);
  });

  // Hộp Phân Phối (2-Tier Dispenser at North Center x=0, z=-1.08)
  const dispGroup = new THREE.Group();
  dispGroup.position.set(0, 0, -1.08);
  const dispFrameMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6, roughness: 0.38 })
  );
  const dispOrangeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.15, roughness: 0.42 })
  );
  const dispBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.15, roughness: 0.42 })
  );
  const dispBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.22, 0.22)), dispFrameMat);
  dispBase.position.y = 0.11;
  const dispLow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.17, 0.2)), dispBlueMat);
  dispLow.position.y = 0.31;
  const dispHigh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.17, 0.2)), dispOrangeMat);
  dispHigh.position.y = 0.5;
  const dispCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.02, 0.24)), aluMat);
  dispCap.position.y = 0.6;
  dispBase.castShadow = true;
  dispLow.castShadow = true;
  dispHigh.castShadow = true;
  dispGroup.add(dispBase, dispLow, dispHigh, dispCap);
  root.add(dispGroup);

  // 4 Stepped Mountains (A, B, C, D) in 1.2 x 1.2 m forest
  // True V3 heights: R1=15 mm, R2=60 mm (exposed 29 mm), R3=115 mm, Summit=195 mm (Ø45x45 hole)
  const mTierMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.66, metalness: 0.06 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.62, metalness: 0.06 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.58, metalness: 0.08 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.52, metalness: 0.08 })),
  ];
  const grooveTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x052e16, roughness: 0.78, metalness: 0.08 })
  );
  const socketMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.75, metalness: 0.3 })
  );
  const flagBrassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.88, roughness: 0.22 })
  );
  const flagClothMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45, metalness: 0.05 })
  );

  const mountainCenters: Array<{ id: string; cx: number; cz: number }> = [
    { id: 'A', cx: -0.32, cz: -0.32 },
    { id: 'B', cx: 0.32, cz: -0.32 },
    { id: 'C', cx: -0.32, cz: 0.32 },
    { id: 'D', cx: 0.32, cz: 0.32 },
  ];

  const mountains: MountainInfo[] = mountainCenters.map(({ id, cx, cz }) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(cx, 0, cz);

    // Tầng 1: 415 x 413 x 15 mm
    const t1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.415, 0.015, 0.413)), mTierMats[0]);
    t1.position.y = 0.0075;
    t1.castShadow = true;
    t1.receiveShadow = true;

    // Tầng 2: 304 x 302 x 45 mm (top y=0.060, exposed R2 = 29 mm)
    const t2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.304, 0.045, 0.302)), mTierMats[1]);
    t2.position.y = 0.015 + 0.0225;
    t2.castShadow = true;
    t2.receiveShadow = true;

    // Tầng 3: 246 x 250 x 55 mm (top y=0.115)
    const t3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.246, 0.055, 0.25)), mTierMats[2]);
    t3.position.y = 0.06 + 0.0275;
    t3.castShadow = true;
    t3.receiveShadow = true;

    // Đỉnh: 149 x 142 x 80 mm (top y=0.195)
    const t4 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.149, 0.08, 0.142)), mTierMats[3]);
    t4.position.y = 0.115 + 0.04;
    t4.castShadow = true;
    t4.receiveShadow = true;

    // Visual groove trims
    const trim1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.413, 0.002, 0.411)), grooveTrimMat);
    trim1.position.y = 0.0152;
    const trim2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.302, 0.002, 0.3)), grooveTrimMat);
    trim2.position.y = 0.0602;
    const trim3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.244, 0.002, 0.248)), grooveTrimMat);
    trim3.position.y = 0.1152;

    // Ø45 mm socket ring at summit (y=0.195)
    const sockRim = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.027, 0.029, 0.004, 24)),
      flagBrassMat
    );
    sockRim.position.y = 0.196;
    const sock = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0225, 0.0225, 0.006, 20)),
      socketMat
    );
    sock.position.y = 0.197;

    // Planted flag mesh (conical Ø22->Ø34 foot, NO wide Ø52 flange!)
    const flagMesh = new THREE.Group();
    flagMesh.position.y = 0.195;
    const cone = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.018, 16)),
      flagBrassMat
    );
    cone.position.y = 0.009;
    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.19, 10)),
      flagBrassMat
    );
    pole.position.y = 0.1;
    const cloth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.003, 0.085, 0.125)),
      flagClothMat
    );
    cloth.position.set(0, 0.15, 0.065);
    flagMesh.add(cone, pole, cloth);
    flagMesh.visible = false;

    mGroup.add(t1, t2, t3, t4, trim1, trim2, trim3, sockRim, sock, flagMesh);
    root.add(mGroup);

    return {
      id,
      cx,
      cz,
      hasFlag: false,
      flagMesh,
      r1Count: 0,
      r2Count: 0,
      r3Count: 0,
      wrongCount: 0,
    };
  });

  // 2x Diagonal Fire-Ladder Bars (Ø20 mm pipe at Y = 0.650 m)
  const ladderBars: LadderBarInfo[] = [];
  const post20Geo = trackGeo(new THREE.BoxGeometry(0.022, 0.65, 0.022));
  const earthColMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.35, roughness: 0.34 })
  );
  const waterColMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, metalness: 0.35, roughness: 0.34 })
  );

  (['west', 'east'] as const).forEach((side) => {
    const sign = side === 'west' ? -1 : 1;
    const start = new THREE.Vector3(sign * 0.34, 0.65, -1.16);
    const end = new THREE.Vector3(sign * 1.16, 0.65, -0.14);
    const dir = start.clone().sub(end);
    const length = dir.length();
    dir.normalize();

    const colStart = new THREE.Mesh(post20Geo, aluMat);
    colStart.position.set(start.x, 0.325, start.z);
    colStart.castShadow = true;
    const colEnd = new THREE.Mesh(post20Geo, aluMat);
    colEnd.position.set(end.x, 0.325, end.z);
    colEnd.castShadow = true;
    root.add(colStart, colEnd);

    const earthRatio = 430 / 1300;
    const midPt = end.clone().lerp(start, earthRatio);

    const earthLen = end.distanceTo(midPt);
    const earthPipe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.01, 0.01, earthLen, 16)),
      earthColMat
    );
    earthPipe.position.copy(end).add(midPt).multiplyScalar(0.5);
    earthPipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    earthPipe.castShadow = true;

    const waterLen = midPt.distanceTo(start);
    const waterPipe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.01, 0.01, waterLen, 16)),
      waterColMat
    );
    waterPipe.position.copy(midPt).add(start).multiplyScalar(0.5);
    waterPipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    waterPipe.castShadow = true;

    const collar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.02, 16)),
      flagClothMat
    );
    collar.position.copy(midPt);
    collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    root.add(earthPipe, waterPipe, collar);
    ladderBars.push({
      id: side,
      start,
      end,
      dir,
      length,
      earthBoundaryT: earthRatio,
    });
  });

  // 300 Glossy Ping-Pong Balls (100 Orange + 200 Blue) via InstancedMesh
  const TOTAL_BALLS = 300;
  const ballGeo = trackGeo(
    new THREE.SphereGeometry(
      BALL_RADIUS,
      isSoftwareGl ? 10 : 16,
      isSoftwareGl ? 8 : 12
    )
  );
  const ballMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: isSoftwareGl ? 0 : 0.78,
      clearcoatRoughness: 0.14,
    })
  );
  const ballInstancedMesh = new THREE.InstancedMesh(ballGeo, ballMat, TOTAL_BALLS);
  ballInstancedMesh.castShadow = !isSoftwareGl;
  ballInstancedMesh.receiveShadow = true;
  ballInstancedMesh.frustumCulled = false;

  const balls: BallSim[] = [];
  const cOrange = new THREE.Color(0xff6b1a);
  const cBlue = new THREE.Color(0x0ea5e9);

  for (let i = 0; i < TOTAL_BALLS; i++) {
    const color: BallColor = i < 100 ? 'orange' : 'blue';
    ballInstancedMesh.setColorAt(i, color === 'orange' ? cOrange : cBlue);
    balls.push({
      active: true,
      color,
      x: 0,
      y: BALL_RADIUS,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      restingTier: 0,
      mountainIdx: -1,
      chutePlacedTimer: 0,
    });
  }
  if (ballInstancedMesh.instanceColor) {
    ballInstancedMesh.instanceColor.needsUpdate = true;
  }
  root.add(ballInstancedMesh);

  // Zero-GC 3D Feedback Ring Pool
  interface EffectSlot {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    age: number;
    duration: number;
  }
  const effectPool: EffectSlot[] = [];
  const ringGeo = trackGeo(new THREE.RingGeometry(0.032, 0.048, 24));
  ringGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 12; i++) {
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.visible = false;
    root.add(mesh);
    effectPool.push({ mesh, mat, age: 1, duration: 0.45 });
  }
  let effectCursor = 0;

  const spawnEffect = (x: number, y: number, z: number, colorHex: number) => {
    const slot = effectPool[effectCursor];
    effectCursor = (effectCursor + 1) % effectPool.length;
    slot.mesh.position.set(x, y + 0.005, z);
    slot.mesh.scale.setScalar(0.6);
    slot.mesh.visible = true;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.85;
    slot.age = 0;
  };

  const getMountainAt = (
    x: number,
    z: number
  ): { idx: number; tier: 0 | 1 | 2 | 3; topY: number; edgeDist: number } => {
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
  };

  const syncBallInstances = () => {
    for (let i = 0; i < TOTAL_BALLS; i++) {
      const b = balls[i];
      if (!b.active) {
        _pos.set(0, -5, 0);
        _scale.setScalar(0.001);
      } else {
        _pos.set(b.x, b.y, b.z);
        _scale.setScalar(1);
      }
      _mat4.compose(_pos, _quat, _scale);
      ballInstancedMesh.setMatrixAt(i, _mat4);
    }
    ballInstancedMesh.instanceMatrix.needsUpdate = true;
    ballInstancedMesh.computeBoundingSphere();
  };

  const resetMatchBalls = (scatterMode: 'dispenser' | 'ready') => {
    mountains.forEach((m) => {
      m.hasFlag = false;
      m.flagMesh.visible = false;
    });

    for (let i = 0; i < TOTAL_BALLS; i++) {
      const b = balls[i];
      b.active = true;
      b.restingTier = 0;
      b.mountainIdx = -1;
      b.chutePlacedTimer = 0;

      if (scatterMode === 'dispenser') {
        const spreadX = (Math.random() - 0.5) * 0.65;
        b.x = spreadX;
        b.z = -0.82 + (Math.random() - 0.5) * 0.24;
        b.y = 0.22 + (i % 10) * 0.035;
        b.vx = (Math.random() - 0.5) * 0.65;
        b.vy = 0;
        b.vz = 0.45 + Math.random() * 0.75;
      } else {
        if (b.color === 'orange') {
          const lane = i % 3;
          if (lane === 0) {
            b.x = (i % 2 === 0 ? -1 : 1) * (0.08 + Math.random() * 0.34);
            b.z = -0.92 + Math.random() * 0.34;
          } else if (lane === 1) {
            b.x = (i % 2 === 0 ? -1 : 1) * (0.68 + Math.random() * 0.36);
            b.z = -0.4 + Math.random() * 0.9;
          } else {
            b.x = (Math.random() - 0.5) * 0.75;
            b.z = 0.62 + Math.random() * 0.26;
          }
        } else {
          const zone = i % 4;
          if (zone === 0) {
            b.x = (Math.random() - 0.5) * 0.85;
            b.z = -0.88 + Math.random() * 0.26;
          } else if (zone === 1) {
            b.x = (Math.random() - 0.5) * 0.14;
            b.z = -0.55 + Math.random() * 1.1;
          } else if (zone === 2) {
            b.x = -0.55 + Math.random() * 1.1;
            b.z = (Math.random() - 0.5) * 0.14;
          } else {
            b.x = (i % 2 === 0 ? -1 : 1) * (0.65 + Math.random() * 0.42);
            b.z = 0.1 + Math.random() * 0.65;
          }
        }
        const mCheck = getMountainAt(b.x, b.z);
        b.y = mCheck.topY + BALL_RADIUS;
        b.vx = 0;
        b.vy = 0;
        b.vz = 0;
      }
    }
    syncBallInstances();
  };

  resetMatchBalls('ready');

  let ejectCooldown = 0;

  const tryPlantFlagOnNearestMountain = (tipX: number, tipY: number, tipZ: number): boolean => {
    for (const m of mountains) {
      if (m.hasFlag) continue;
      const distXZ = Math.hypot(tipX - m.cx, tipZ - m.cz);
      if (distXZ <= 0.115 && tipY >= 0.14 && tipY <= 0.46) {
        m.hasFlag = true;
        m.flagMesh.visible = true;
        spawnEffect(m.cx, 0.2, m.cz, 0xfacc15);
        return true;
      }
    }
    return false;
  };

  const dropBallAtIntake = (
    color: BallColor,
    robotX: number,
    robotY: number,
    robotZ: number,
    robotYaw: number
  ) => {
    const freeBall =
      balls.find((b) => !b.active && b.color === color) ??
      balls.find((b) => !b.active);
    if (!freeBall) return;
    const sinY = Math.sin(robotYaw);
    const cosY = Math.cos(robotYaw);
    freeBall.active = true;
    freeBall.color = color;
    freeBall.chutePlacedTimer = 0;
    freeBall.x = robotX + sinY * 0.165;
    freeBall.z = robotZ + cosY * 0.165;
    freeBall.y = robotY + BALL_RADIUS + 0.004;
    freeBall.vx = sinY * 0.38;
    freeBall.vz = cosY * 0.38;
    freeBall.vy = 0;
    syncBallInstances();
  };

  const updateBallsAndScore = (
    dt: number,
    robotX: number,
    robotY: number,
    robotZ: number,
    robotYaw: number,
    m3Spin: number,
    s1Step: number,
    s3GateOpen: number,
    carriedBalls: BallColor[],
    climbZone: ClimbZone,
    p12Warnings: number,
    p12Penalties: number,
    s02YellowCards: number,
    hopperJammed: boolean,
    onBallEjected?: (color: BallColor) => void,
    transitCount = 0,
    onBallCaptured?: (color: BallColor) => void
  ): MatchScoreSnapshot => {
    const safeDt = Math.min(dt, 0.04);
    const sinY = Math.sin(robotYaw);
    const cosY = Math.cos(robotYaw);

    // Update 3D feedback rings
    for (const slot of effectPool) {
      if (!slot.mesh.visible) continue;
      slot.age += safeDt;
      const p = slot.age / slot.duration;
      if (p >= 1) {
        slot.mesh.visible = false;
      } else {
        slot.mesh.scale.setScalar(0.6 + p * 2.1);
        slot.mat.opacity = 0.85 * (1 - p);
      }
    }

    // Ø60 Intake Roller World Position (axis Y_doc=38 -> z_local=+0.0945 m)
    const intakeX = robotX + sinY * 0.105;
    const intakeZ = robotZ + cosY * 0.105;

    // 180 mm S1 Chute Mouth & 13 mm Skirt World Position (pivot Y22 Z160 -> z_local=0.1105, y_local=0.160)
    const chuteDeg = S1_CHUTE_ANGLES_DEG[s1Step] ?? S1_CHUTE_ANGLES_DEG[0];
    const chuteRad = THREE.MathUtils.degToRad(chuteDeg);
    const mouthLocalZ = 0.1105 + 0.18 * Math.cos(chuteRad);
    const mouthLocalY = 0.16 - 0.18 * Math.sin(chuteRad);
    const chuteX = robotX + sinY * mouthLocalZ;
    const chuteZ = robotZ + cosY * mouthLocalZ;
    const chuteY = robotY + mouthLocalY;

    ejectCooldown = Math.max(0, ejectCooldown - safeDt);
    if (
      s1Step >= 1 &&
      s3GateOpen > 0.35 &&
      !hopperJammed &&
      carriedBalls.length > 0 &&
      ejectCooldown <= 0
    ) {
      const ejectedColor = carriedBalls.pop()!;
      const freeBall =
        balls.find((b) => !b.active && b.color === ejectedColor) ??
        balls.find((b) => !b.active);
      if (freeBall) {
        freeBall.active = true;
        freeBall.color = ejectedColor;
        freeBall.chutePlacedTimer = 1.4;
        // Release from 20 mm behind mouth (where S3 gate opens)
        const gateLocalZ = 0.1105 + 0.16 * Math.cos(chuteRad);
        const gateLocalY = 0.16 - 0.16 * Math.sin(chuteRad);
        freeBall.x = robotX + sinY * gateLocalZ + (Math.random() - 0.5) * 0.012;
        freeBall.z = robotZ + cosY * gateLocalZ + (Math.random() - 0.5) * 0.012;
        freeBall.y = robotY + gateLocalY + 0.015;

        // Exact calculated mouth speeds from Section 3.5: R3=0.26, R2=0.44, Fire=0.56, R1=0.57 m/s
        const vOut =
          s1Step === 1 ? 0.26 : s1Step === 2 ? 0.44 : s1Step === 3 ? 0.56 : 0.57;
        freeBall.vx = sinY * Math.cos(chuteRad) * vOut + (Math.random() - 0.5) * 0.015;
        freeBall.vz = cosY * Math.cos(chuteRad) * vOut + (Math.random() - 0.5) * 0.015;
        freeBall.vy = -Math.sin(chuteRad) * vOut * 0.45;
        ejectCooldown = 0.18;

        onBallEjected?.(ejectedColor);
        spawnEffect(
          chuteX,
          Math.max(0.01, chuteY - 0.015),
          chuteZ,
          ejectedColor === 'orange' ? 0xfb923c : 0x38bdf8
        );
      }
    }

    mountains.forEach((m) => {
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
      const b = balls[i];
      if (!b.active) continue;
      if (b.chutePlacedTimer > 0) b.chutePlacedTimer = Math.max(0, b.chutePlacedTimer - safeDt);

      const prevX = b.x;
      const prevZ = b.z;
      const prevY = b.y;

      b.vy -= 9.81 * safeDt;
      b.x += b.vx * safeDt;
      b.y += b.vy * safeDt;
      b.z += b.vz * safeDt;

      // Rolling drag: gentle rolling on smooth EVA/mountains (less sticky than before)
      const onFloor = b.y <= BALL_RADIUS + 0.004;
      const damp = Math.exp(-(onFloor ? 2.6 : 0.4) * safeDt);
      b.vx *= damp;
      b.vz *= damp;

      // Perimeter Fence bounce (e ~ 0.85 hard polycarbonate)
      const limit = 1.18;
      if (b.x < -limit) { b.x = -limit; b.vx = Math.abs(b.vx) * 0.72; }
      if (b.x > limit) { b.x = limit; b.vx = -Math.abs(b.vx) * 0.72; }
      if (b.z < -limit) { b.z = -limit; b.vz = Math.abs(b.vz) * 0.72; }
      if (b.z > limit) { b.z = limit; b.vz = -Math.abs(b.vz) * 0.72; }

      if (Math.abs(b.x) < 0.265 && b.z < -0.95) {
        b.z = -0.95;
        b.vz = Math.abs(b.vz) * 0.65;
      }

      // Chute Mouth Skirt B17 Collision (creates real 48 mm pocket when stopped, OR knocks balls off if raised/moved too early!)
      if (s1Step >= 1) {
        const dxMouth = b.x - chuteX;
        const dzMouth = b.z - chuteZ;
        // Project into robot local axes: forward along (sinY, cosY), lateral along (cosY, -sinY)
        const fwdOffset = dxMouth * sinY + dzMouth * cosY;
        const latOffset = dxMouth * cosY - dzMouth * sinY;
        if (
          Math.abs(latOffset) < 0.052 &&
          Math.abs(fwdOffset) < 0.024 &&
          b.y >= chuteY - 0.022 &&
          b.y <= chuteY + 0.032
        ) {
          // Ball hits B17 skirt / chute lip: keep inside pocket (forward) or push outward if chute sweeps through it
          const pushSign = fwdOffset >= 0 ? 1 : -1;
          if (b.chutePlacedTimer > 0 && fwdOffset < 0) {
            // Rebounded from mountain wall back against skirt: damped silicone catch inside 48 mm pocket!
            b.x = chuteX + sinY * 0.026 + cosY * latOffset;
            b.z = chuteZ + cosY * 0.026 - sinY * latOffset;
            b.vx *= 0.25;
            b.vz *= 0.25;
          } else if (Math.abs(fwdOffset) < 0.02) {
            // Chute physically bumps ball (e.g. player swept chute into settled ball)
            b.x += sinY * pushSign * 0.014;
            b.z += cosY * pushSign * 0.014;
            b.vx += sinY * pushSign * 0.22;
            b.vz += cosY * pushSign * 0.22;
          }
        }
      }

      // Mountain Tier Collisions (hard surface e ~ 0.85 on vertical risers, realistic ping-pong physics!)
      const mInfo = getMountainAt(b.x, b.z);
      const surfaceY = mInfo.topY + BALL_RADIUS;

      if (b.y <= surfaceY) {
        if (surfaceY - b.y > 0.022 && mInfo.idx !== -1) {
          // Ball struck a vertical riser wall between tiers -> bounce off with hard-surface restitution!
          const m = mountains[mInfo.idx];
          const dx = prevX - m.cx;
          const dz = prevZ - m.cz;
          if (Math.abs(dx) > Math.abs(dz)) {
            b.x = prevX;
            b.vx = Math.sign(dx || 1) * Math.max(0.14, Math.abs(b.vx) * 0.72);
            b.vz *= 0.78;
          } else {
            b.z = prevZ;
            b.vz = Math.sign(dz || 1) * Math.max(0.14, Math.abs(b.vz) * 0.72);
            b.vx *= 0.78;
          }
          b.y = Math.max(prevY, b.y);
        } else {
          b.y = surfaceY;
          if (mInfo.idx !== -1 && mInfo.tier > 0) {
            // Ping-pong on painted/hard mountain tier (e ~ 0.80 vertical rebound if fast, damps gently if slow)
            if (b.vy < -0.45) {
              b.vy = -b.vy * 0.62;
            } else if (b.vy < -0.14) {
              b.vy = -b.vy * 0.35;
            } else {
              b.vy = 0;
            }
            // Rolling friction on tier surface
            b.vx *= 0.82;
            b.vz *= 0.82;

            // R2 29 mm shelf stability check: only ~9 mm window! If overhanging outer edge (>11 mm), tip down to R1!
            if (mInfo.tier === 2 && mInfo.edgeDist < 0.01) {
              const m = mountains[mInfo.idx];
              const dx = b.x - m.cx;
              const dz = b.z - m.cz;
              if (Math.abs(dx) > Math.abs(dz)) {
                b.vx += Math.sign(dx) * 0.32;
              } else {
                b.vz += Math.sign(dz) * 0.32;
              }
            }
          } else {
            // EVA mat bounce (e ~ 0.55)
            if (b.vy < -0.22) b.vy = -b.vy * 0.52;
            else b.vy = 0;
          }
        }
      }

      // Ball-to-Ball collision on mountain tiers (so dumping continuously in one spot knocks balls off!)
      if (mInfo.idx !== -1 && mInfo.tier > 0) {
        for (let j = 0; j < TOTAL_BALLS; j++) {
          if (j === i) continue;
          const o = balls[j];
          if (!o.active || o.mountainIdx !== mInfo.idx) continue;
          if (Math.abs(o.y - b.y) > 0.032) continue;
          const dxB = b.x - o.x;
          const dzB = b.z - o.z;
          const dB = Math.hypot(dxB, dzB);
          if (dB > 0.0005 && dB < 0.039) {
            const nx = dxB / dB;
            const nz = dzB / dB;
            const overlap = (0.039 - dB) * 0.5;
            b.x += nx * overlap;
            b.z += nz * overlap;
            o.x -= nx * overlap;
            o.z -= nz * overlap;
            b.vx += nx * 0.18;
            b.vz += nz * 0.18;
            o.vx -= nx * 0.14;
            o.vz -= nz * 0.14;
          }
        }
      }

      // Intake Ø60 Roller (36 mm clearance under roller -> balls roll UNDER it into 52° conveyor)
      // plus OBB chassis collision so floor balls never clip into PLA side trusses or rear bay
      if (robotY < 0.04 && b.y < 0.095) {
        const dxR = b.x - robotX;
        const dzR = b.z - robotZ;
        const fwdLocal = dxR * sinY + dzR * cosY;
        const latLocal = dxR * cosY - dzR * sinY;
        const inFrontMouth =
          fwdLocal >= 0.04 && fwdLocal <= 0.182 && Math.abs(latLocal) <= 0.122;

        if (
          m3Spin > 0.15 &&
          carriedBalls.length + transitCount < 10 &&
          inFrontMouth &&
          b.y < 0.085
        ) {
          b.active = false;
          if (onBallCaptured) {
            onBallCaptured(b.color);
          } else {
            carriedBalls.push(b.color);
          }
          spawnEffect(intakeX, 0.014, intakeZ, b.color === 'orange' ? 0xf97316 : 0x38bdf8);
          continue;
        } else if (
          m3Spin > 0.15 &&
          carriedBalls.length + transitCount < 10 &&
          fwdLocal >= 0.125 &&
          fwdLocal <= 0.182 &&
          Math.abs(latLocal) > 0.122 &&
          Math.abs(latLocal) <= 0.146 &&
          b.y < 0.085
        ) {
          // Front corner EVA chamfer guides slightly off-center balls toward Ø60 mouth instead of pushing sideways away
          const pullLat = -Math.sign(latLocal) * 0.9 * safeDt;
          b.vx += pullLat * cosY;
          b.vz -= pullLat * sinY;
        } else if (m3Spin < -0.15 && inFrontMouth && b.y < 0.085) {
          b.vx += sinY * 1.35 * safeDt;
          b.vz += cosY * 1.35 * safeDt;
        } else {
          // OBB chassis collision: halfX = 0.1375 + 0.020 = 0.1575, halfZ = 0.1325 + 0.020 = 0.1525
          const halfX = 0.1575;
          const halfZ = 0.1525;
          if (Math.abs(latLocal) < halfX && Math.abs(fwdLocal) < halfZ) {
            const penLat = halfX - Math.abs(latLocal);
            const penFwd = halfZ - Math.abs(fwdLocal);
            let pushLat = 0;
            let pushFwd = 0;
            if (penLat < penFwd) {
              pushLat = Math.sign(latLocal || 1) * (penLat + 0.002);
            } else {
              pushFwd = Math.sign(fwdLocal || 1) * (penFwd + 0.002);
            }
            const worldPushX = pushFwd * sinY + pushLat * cosY;
            const worldPushZ = pushFwd * cosY - pushLat * sinY;
            b.x += worldPushX;
            b.z += worldPushZ;
            const pLen = Math.hypot(worldPushX, worldPushZ) || 1;
            b.vx += (worldPushX / pLen) * 0.24;
            b.vz += (worldPushZ / pLen) * 0.24;
          }
        }
      }

      const finalM = getMountainAt(b.x, b.z);
      b.mountainIdx = finalM.idx;
      b.restingTier = finalM.tier;

      const inFireZone =
        b.y < 0.05 &&
        b.z <= -0.6 &&
        b.z >= -1.2 &&
        (b.x <= -0.6 || b.x >= 0.6);

      if (inFireZone) {
        if (b.color === 'orange') orangeInFire++;
        else wrongBalls++;
      } else if (finalM.idx !== -1 && finalM.tier > 0) {
        const m = mountains[finalM.idx];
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

    syncBallInstances();

    let flagsStandard = 0;
    let flagsFull3Tiers = 0;
    for (const m of mountains) {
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
      climbZone === 'water'
        ? 0.2
        : climbZone === 'earth'
          ? 0.1
          : climbZone === 'touch'
            ? 0.05
            : 0;
    const multiplierK = Number((1 + climbBonusK).toFixed(2));
    const prePenalty = Math.ceil(missionPoints * multiplierK);
    const finalScore = prePenalty - p12Penalties * 5 - s02YellowCards * 10;

    return {
      orangeInFire,
      blueR1,
      blueR2,
      blueR3,
      flagsStandard,
      flagsFull3Tiers,
      wrongBalls,
      missionPoints,
      climbZone,
      climbBonusK,
      multiplierK,
      p12Warnings,
      p12Penalties,
      s02YellowCards,
      finalScore,
    };
  };

  return {
    root,
    studioFloor,
    mountains,
    ladderBars,
    balls,
    ballInstancedMesh,
    spawnEffect,
    resetMatchBalls,
    dropBallAtIntake,
    updateBallsAndScore,
    tryPlantFlagOnNearestMountain,
    getMountainAt,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
    },
  };
}
