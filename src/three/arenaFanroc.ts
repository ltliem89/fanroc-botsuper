import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';
import {
  BALL_RADIUS,
  LADDER_BAR_DEFS,
  MOUNTAIN_DEFS,
  TOTAL_BALLS,
  type FanrocSimState,
  type LadderBarDef,
  type SimHooks,
} from '../sim/fanrocSim';

export type { BallColor, ClimbZone, MatchScoreSnapshot } from '../sim/fanrocSim';

export interface MountainVisual {
  id: string;
  cx: number;
  cz: number;
  flagMesh: THREE.Group;
}

export interface FanrocArena {
  root: THREE.Group;
  studioFloor: THREE.Mesh;
  mountains: MountainVisual[];
  ladderBars: LadderBarDef[];
  ballInstancedMesh: THREE.InstancedMesh;
  hooks: SimHooks;
  spawnEffect: (x: number, y: number, z: number, colorHex: number) => void;
  syncFromSimState: (state: FanrocSimState, dt: number) => void;
  dispose: () => void;
}

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);

function createDriverZoneTexture(
  label: string,
  borderHex: string,
  bgHex: string
): THREE.CanvasTexture {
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

  // Driver Zones outside South Fence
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

  // 2-Tier Dispenser at North Center x=0, z=-1.08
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

  const mountains: MountainVisual[] = MOUNTAIN_DEFS.map(({ id, cx, cz }) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(cx, 0, cz);

    const t1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.415, 0.015, 0.413)), mTierMats[0]);
    t1.position.y = 0.0075;
    t1.castShadow = true;
    t1.receiveShadow = true;

    const t2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.304, 0.045, 0.302)), mTierMats[1]);
    t2.position.y = 0.015 + 0.0225;
    t2.castShadow = true;
    t2.receiveShadow = true;

    const t3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.246, 0.055, 0.25)), mTierMats[2]);
    t3.position.y = 0.06 + 0.0275;
    t3.castShadow = true;
    t3.receiveShadow = true;

    const t4 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.149, 0.08, 0.142)), mTierMats[3]);
    t4.position.y = 0.115 + 0.04;
    t4.castShadow = true;
    t4.receiveShadow = true;

    const trim1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.413, 0.002, 0.411)), grooveTrimMat);
    trim1.position.y = 0.0152;
    const trim2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.302, 0.002, 0.3)), grooveTrimMat);
    trim2.position.y = 0.0602;
    const trim3 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.244, 0.002, 0.248)), grooveTrimMat);
    trim3.position.y = 0.1152;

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

    return { id, cx, cz, flagMesh };
  });

  // 2x Diagonal Fire-Ladder Bars (Ø20 mm pipe at Y = 0.650 m)
  const post20Geo = trackGeo(new THREE.BoxGeometry(0.022, 0.65, 0.022));
  const earthColMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.35, roughness: 0.34 })
  );
  const waterColMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, metalness: 0.35, roughness: 0.34 })
  );

  LADDER_BAR_DEFS.forEach((bar) => {
    const colStart = new THREE.Mesh(post20Geo, aluMat);
    colStart.position.set(bar.start.x, 0.325, bar.start.z);
    colStart.castShadow = true;
    const colEnd = new THREE.Mesh(post20Geo, aluMat);
    colEnd.position.set(bar.end.x, 0.325, bar.end.z);
    colEnd.castShadow = true;
    root.add(colStart, colEnd);

    const midPt = bar.end.clone().lerp(bar.start, bar.earthBoundaryT);

    const earthLen = bar.end.distanceTo(midPt);
    const earthPipe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.01, 0.01, earthLen, 16)),
      earthColMat
    );
    earthPipe.position.copy(bar.end).add(midPt).multiplyScalar(0.5);
    earthPipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bar.dir);
    earthPipe.castShadow = true;

    const waterLen = midPt.distanceTo(bar.start);
    const waterPipe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.01, 0.01, waterLen, 16)),
      waterColMat
    );
    waterPipe.position.copy(midPt).add(bar.start).multiplyScalar(0.5);
    waterPipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bar.dir);
    waterPipe.castShadow = true;

    const collar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.02, 16)),
      flagClothMat
    );
    collar.position.copy(midPt);
    collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bar.dir);

    root.add(earthPipe, waterPipe, collar);
  });

  // 300 Glossy Ping-Pong Balls (100 Orange + 200 Blue) driven directly by FanrocSimState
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

  const cOrange = new THREE.Color(0xff6b1a);
  const cBlue = new THREE.Color(0x0ea5e9);
  for (let i = 0; i < TOTAL_BALLS; i++) {
    ballInstancedMesh.setColorAt(i, i < 100 ? cOrange : cBlue);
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

  const hooks: SimHooks = {
    onEffect: spawnEffect,
    onFlagPlanted: (idx: number) => {
      if (mountains[idx]) mountains[idx].flagMesh.visible = true;
    },
    onFlagsReset: () => {
      for (const m of mountains) m.flagMesh.visible = false;
    },
  };

  const syncFromSimState = (state: FanrocSimState, dt: number) => {
    // Update 3D feedback rings
    for (const slot of effectPool) {
      if (!slot.mesh.visible) continue;
      slot.age += dt;
      const p = slot.age / slot.duration;
      if (p >= 1) {
        slot.mesh.visible = false;
      } else {
        slot.mesh.scale.setScalar(0.6 + p * 2.1);
        slot.mat.opacity = 0.85 * (1 - p);
      }
    }

    // Sync mountain flags
    for (let i = 0; i < mountains.length; i++) {
      mountains[i].flagMesh.visible = state.mountains[i]?.hasFlag ?? false;
    }

    // Sync all 300 ball instances from single-entity state
    for (let i = 0; i < TOTAL_BALLS; i++) {
      const b = state.balls[i];
      _pos.set(b.x, b.y, b.z);
      _scale.setScalar(1);
      _mat4.compose(_pos, _quat, _scale);
      ballInstancedMesh.setMatrixAt(i, _mat4);
    }
    ballInstancedMesh.instanceMatrix.needsUpdate = true;
    // frustumCulled is false: recomputing the bounding sphere of 300
    // instances every frame was pure waste.
  };

  return {
    root,
    studioFloor,
    mountains,
    ladderBars: LADDER_BAR_DEFS,
    ballInstancedMesh,
    hooks,
    spawnEffect,
    syncFromSimState,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      extraTextures.forEach((t) => t.dispose());
    },
  };
}
