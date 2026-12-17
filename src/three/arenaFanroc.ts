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

export interface FanrocArena {
  root: THREE.Group;
  studioFloor: THREE.Mesh;
  mountains: MountainInfo[];
  ladderBars: LadderBarInfo[];
  balls: BallSim[];
  ballInstancedMesh: THREE.InstancedMesh;
  spawnEffect: (x: number, y: number, z: number, colorHex: number) => void;
  resetMatchBalls: (scatterMode: 'dispenser' | 'ready') => void;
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
    s02YellowCards: number
  ) => MatchScoreSnapshot;
  tryPlantFlagOnNearestMountain: (tipX: number, tipY: number, tipZ: number) => boolean;
  getMountainAt: (x: number, z: number) => { idx: number; tier: 0 | 1 | 2 | 3; topY: number };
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

  // Khu Điều Khiển (Driver Stations) outside South Fence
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

  // Top aluminum rim along fence for crisp silhouette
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
  const mTierMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68, metalness: 0.05 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.64, metalness: 0.05 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6, metalness: 0.06 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.54, metalness: 0.08 })),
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

    // Tầng 1: 415 x 413 x 15 mm + rim
    const t1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.415, 0.015, 0.413)), mTierMats[0]);
    t1.position.y = 0.0075;
    t1.castShadow = true;
    t1.receiveShadow = true;

    // Tầng 2: 304 x 302 x 45 mm
    const t2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.304, 0.045, 0.302)), mTierMats[1]);
    t2.position.y = 0.015 + 0.0225;
    t2.castShadow = true;
    t2.receiveShadow = true;

    // Tầng 3: 246 x 250 x 55 mm
    const t3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.246, 0.055, 0.25)), mTierMats[2]);
    t3.position.y = 0.06 + 0.0275;
    t3.castShadow = true;
    t3.receiveShadow = true;

    // Đỉnh: 149 x 142 x 80 mm
    const t4 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.149, 0.08, 0.142)), mTierMats[3]);
    t4.position.y = 0.115 + 0.04;
    t4.castShadow = true;
    t4.receiveShadow = true;

    // Visual groove step trims + subtle outer retention lips so Rãnh 1, 2, 3 are crisp
    const trim1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.412, 0.003, 0.41)), grooveTrimMat);
    trim1.position.y = 0.0155;
    const trim2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.302, 0.003, 0.3)), grooveTrimMat);
    trim2.position.y = 0.0605;
    const trim3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.244, 0.003, 0.248)), grooveTrimMat);
    trim3.position.y = 0.1155;

    // Ø45 mm socket ring + outer brass collar on summit (y = 0.195)
    const sockRim = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.03, 0.005, 24)),
      flagBrassMat
    );
    sockRim.position.y = 0.196;
    const sock = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0225, 0.0225, 0.007, 20)),
      socketMat
    );
    sock.position.y = 0.197;

    // Planted flag mesh
    const flagMesh = new THREE.Group();
    flagMesh.position.y = 0.195;
    const cone = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.019, 0.014, 0.03, 16)),
      flagBrassMat
    );
    cone.position.y = 0.012;
    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.13, 10)),
      flagBrassMat
    );
    pole.position.y = 0.08;
    const cloth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.003, 0.052, 0.078)),
      flagClothMat
    );
    cloth.position.set(0, 0.12, 0.04);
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
  const ballGeo = trackGeo(new THREE.SphereGeometry(BALL_RADIUS, 16, 12));
  const ballMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: isSoftwareGl ? 0 : 0.75,
      clearcoatRoughness: 0.16,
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
    });
  }
  if (ballInstancedMesh.instanceColor) {
    ballInstancedMesh.instanceColor.needsUpdate = true;
  }
  root.add(ballInstancedMesh);

  // Zero-GC 3D Feedback Ring Pool (pickup, score, flag, ladder latch)
  interface EffectSlot {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    age: number;
    duration: number;
  }
  const effectPool: EffectSlot[] = [];
  const ringGeo = trackGeo(new THREE.RingGeometry(0.032, 0.048, 24));
  ringGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 10; i++) {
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

  const getMountainAt = (x: number, z: number): { idx: number; tier: 0 | 1 | 2 | 3; topY: number } => {
    for (let i = 0; i < mountains.length; i++) {
      const m = mountains[i];
      const dx = Math.abs(x - m.cx);
      const dz = Math.abs(z - m.cz);
      if (dx <= 0.0745 && dz <= 0.071) return { idx: i, tier: 3, topY: 0.195 };
      if (dx <= 0.123 && dz <= 0.125) return { idx: i, tier: 3, topY: 0.115 };
      if (dx <= 0.152 && dz <= 0.151) return { idx: i, tier: 2, topY: 0.06 };
      if (dx <= 0.2075 && dz <= 0.2065) return { idx: i, tier: 1, topY: 0.015 };
    }
    return { idx: -1, tier: 0, topY: 0 };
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
            b.x = (i % 2 === 0 ? -1 : 1) * (0.25 + Math.random() * 0.48);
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
      if (distXZ <= 0.12 && tipY >= 0.12 && tipY <= 0.34) {
        m.hasFlag = true;
        m.flagMesh.visible = true;
        spawnEffect(m.cx, 0.2, m.cz, 0xfacc15);
        return true;
      }
    }
    return false;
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
    s02YellowCards: number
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

    const intakeX = robotX + sinY * 0.135;
    const intakeZ = robotZ + cosY * 0.135;

    ejectCooldown = Math.max(0, ejectCooldown - safeDt);
    if (s1Step >= 1 && s3GateOpen > 0.35 && carriedBalls.length > 0 && ejectCooldown <= 0) {
      const chuteDeg = S1_CHUTE_ANGLES_DEG[s1Step] ?? 39;
      const chuteRad = THREE.MathUtils.degToRad(chuteDeg);
      const mouthLocalZ = 0.1125 + 0.17 * Math.cos(chuteRad);
      const mouthLocalY = 0.162 - 0.17 * Math.sin(chuteRad);
      const chuteX = robotX + sinY * mouthLocalZ;
      const chuteZ = robotZ + cosY * mouthLocalZ;

      const ejectedColor = carriedBalls.pop()!;
      const freeBall =
        balls.find((b) => !b.active && b.color === ejectedColor) ??
        balls.find((b) => !b.active);
      if (freeBall) {
        freeBall.active = true;
        freeBall.color = ejectedColor;
        freeBall.x = chuteX + (Math.random() - 0.5) * 0.018;
        freeBall.z = chuteZ + (Math.random() - 0.5) * 0.018;
        freeBall.y = robotY + mouthLocalY;
        // Felt liner + two 3 mm deceleration ribs keep exit speed low so balls stay in 29-55 mm grooves
        const ejectSpeed = s1Step === 1 ? 0.26 : s1Step >= 3 ? 0.13 : 0.17;
        freeBall.vx = sinY * ejectSpeed + (Math.random() - 0.5) * 0.03;
        freeBall.vz = cosY * ejectSpeed + (Math.random() - 0.5) * 0.03;
        freeBall.vy = -0.04;
        ejectCooldown = s1Step >= 3 ? 0.28 : 0.15;
        spawnEffect(
          freeBall.x,
          Math.max(0.01, freeBall.y - 0.02),
          freeBall.z,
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

      b.vy -= 9.81 * safeDt;
      b.x += b.vx * safeDt;
      b.y += b.vy * safeDt;
      b.z += b.vz * safeDt;

      const damp = Math.exp(-3.4 * safeDt);
      b.vx *= damp;
      b.vz *= damp;

      const limit = 1.18;
      if (b.x < -limit) { b.x = -limit; b.vx = Math.abs(b.vx) * 0.45; }
      if (b.x > limit) { b.x = limit; b.vx = -Math.abs(b.vx) * 0.45; }
      if (b.z < -limit) { b.z = -limit; b.vz = Math.abs(b.vz) * 0.45; }
      if (b.z > limit) { b.z = limit; b.vz = -Math.abs(b.vz) * 0.45; }

      if (Math.abs(b.x) < 0.265 && b.z < -0.95) {
        b.z = -0.95;
        b.vz = Math.abs(b.vz) * 0.4;
      }

      const mInfo = getMountainAt(b.x, b.z);
      const surfaceY = mInfo.topY + BALL_RADIUS;
      if (b.y <= surfaceY) {
        if (surfaceY - b.y > 0.025 && mInfo.idx !== -1) {
          const m = mountains[mInfo.idx];
          const dx = b.x - m.cx;
          const dz = b.z - m.cz;
          if (Math.abs(dx) > Math.abs(dz)) {
            b.x += Math.sign(dx) * 0.015;
            b.vx = Math.sign(dx) * Math.max(0.12, Math.abs(b.vx) * 0.4);
          } else {
            b.z += Math.sign(dz) * 0.015;
            b.vz = Math.sign(dz) * Math.max(0.12, Math.abs(b.vz) * 0.4);
          }
        } else {
          b.y = surfaceY;
          if (mInfo.idx !== -1 && mInfo.tier > 0) {
            // Mountain groove friction: gentle drops stay on the tier; fast impacts still bounce off
            b.vx *= 0.65;
            b.vz *= 0.65;
            if (b.vy < -0.35) b.vy = -b.vy * 0.22;
            else b.vy = 0;
          } else {
            if (b.vy < -0.15) b.vy = -b.vy * 0.28;
            else b.vy = 0;
          }
        }
      }

      if (robotY < 0.04) {
        const dxIntake = b.x - intakeX;
        const dzIntake = b.z - intakeZ;
        const distIntake = Math.hypot(dxIntake, dzIntake);
        if (m3Spin > 0.15 && carriedBalls.length < 12 && distIntake < 0.15 && b.y < 0.09) {
          b.active = false;
          carriedBalls.push(b.color);
          spawnEffect(b.x, 0.01, b.z, b.color === 'orange' ? 0xf97316 : 0x38bdf8);
          continue;
        } else if (m3Spin < -0.15 && distIntake < 0.16 && b.y < 0.09) {
          const nx = dxIntake / (distIntake || 1);
          const nz = dzIntake / (distIntake || 1);
          b.vx += nx * 0.9 * safeDt;
          b.vz += nz * 0.9 * safeDt;
        } else {
          const dxR = b.x - robotX;
          const dzR = b.z - robotZ;
          const distR = Math.hypot(dxR, dzR);
          if (distR < 0.155 && b.y < 0.08) {
            const nx = dxR / (distR || 1);
            const nz = dzR / (distR || 1);
            b.x = robotX + nx * 0.158;
            b.z = robotZ + nz * 0.158;
            b.vx += nx * 0.25;
            b.vz += nz * 0.25;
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
