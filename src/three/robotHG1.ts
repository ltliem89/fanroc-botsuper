import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface TransitBallVisual {
  progress: number; // 0 (roller mouth) -> 1 (hopper top drop)
  color: 'orange' | 'blue';
}

export interface RobotRigState {
  explodeFactor: number; // 0..1
  /**
   * 10-Step 3D-Print Assembly Mode (1..10, 10 = fully assembled robot):
   * 1: G01 Monolithic PLA Truss Chassis + Ø10 Alu Tube + EVA Bumpers
   * 2: TT Yellow Motor Cassettes (L/R) + PLA-Core Rubber Wheels Ø65×20 + Rear/Mid Casters
   * 3: Rear Tail Winch Assembly (M4 + GT2 6:1 16T:96T + Ø44 Ratchet & Pawl)
   * 4: 62° Separable Conveyor + Ø60 Roller + Ø5 Shafts + 625 Bearings + 0.65mm PET B13 + EVA comb deflector + catching chute
   * 5: G02 / G03 Monolithic PLA Truss Side Frames (with wheel-well arches)
   * 6: 2× Telescoping 15×15 / 12×12 Alu Columns (≤600, ≥120 overlap) + Braces + Top CoM Pulley
   * 7: Monolithic PLA Hopper + Clear Seamless PET Liner + Funnel 96 + Rounded B18
   * 8: 180 mm PET-Lined Chute (S1 MG996R + S3 MG90S) + Flag Arm (S4+S2) + Hook (S5)
   * 9: P05 Rear Bar + Hidden Vented Electronics Housing E01 & Slide-Out Tray E02
   * 10: E03 Centered Low Sliding 2×18650 Battery Tray (X0, Y128–154, Z16–38)
   */
  assemblyStep: number;
  electronicsDrawerOut: boolean;
  batterySlideMm: number; // LOCKED 180 mm (centre z-47.5; 19/12 deflector design, no forward slide)
  s1TiltStep: number;
  s1AngleDegOverride?: number;
  s2ClampOpen: number;
  s3GateOpen: number;
  s4FlagStep: number;
  s5HookStep: number;
  hookLatchedOnBar: boolean;
  hookWorldPos: THREE.Vector3;
  m3IntakeSpin: number;
  m4WinchSpool: number;
  winchLowering?: boolean;
  hasFlagLoaded: boolean;
  carriedBallColors: Array<'orange' | 'blue'>;
  transitBalls: TransitBallVisual[];
  leftWheelAngle: number;
  rightWheelAngle: number;
  showRuleCage: boolean;
  xrayHopper: boolean;
  selectedSubsystem: string | null;
}

// Stow -82 deg (was -88): mouth z=+135 mm inside the 300 mm start box, and the
// ceiling (now starting 70 mm from the pivot) stays above hopper balls when folded.
export const S1_CHUTE_ANGLES_DEG = [-82, 9.3, 25.0, 42.7, 44.9] as const;
export const S4_FLAG_ANGLES_DEG = [82, 60, 45, 26, 10.2] as const;
export const S5_HOOK_ANGLES_DEG = [38, 12, 56, 72] as const;

// Exact Conveyor Geometry Constants (shared with physics!)
// 19/12 NEW ball-unit geometry (docs/HINH-HOC-CUM-BONG-MOI-19-12.md, script-checked
// full cleat revolution): shafts back to n0, centres 230 -> 222 mm, high shaft
// y236.0 z-84.2, PU O4 belts OUTSIDE the ball bore at x+-106 on pitch r11 pulleys,
// 513.1 mm loop, 8 cleats at 64.1 mm pitch sweeping r36.0 (y4.0..272.1, z-120.3..+56.0,
// winch-cable clearance 6.2 mm, was 2.2). Low cleat base n+4.6..7.6 passes under the
// EVA comb finger tips (n+9.5); arms/ears/shoes clamp the belts outboard. EVA comb,
// catching chute, hopper and roller unchanged, so the ball model margin over the
// chute lip is still only +2.7 mm: friction/restitution unmeasured, prototype gate
// before big prints. M3 is no longer coaxial (see intake group).
export const CONVEYOR_LOW_POS = new THREE.Vector3(0, 0.04, 0.02);
export const CONVEYOR_HIGH_POS = new THREE.Vector3(0, 0.236, -0.0842);
export const CONVEYOR_SPEED_MPS = 0.2; // model checked 0.164..0.280, M3 unmeasured
export const CONVEYOR_CLEATS_PER_SEC = 3.12; // 8 cleats, 64.1 mm pitch on 513.1 mm loop

export interface ThingBotHG1Model {
  root: THREE.Group;
  rig: {
    chassisGroup: THREE.Group;
    drivetrainGroup: THREE.Group;
    winchGroup: THREE.Group;
    intakeGroup: THREE.Group;
    sideFramesGroup: THREE.Group;
    columnsGroup: THREE.Group;
    hopperGroup: THREE.Group;
    mechanismsGroup: THREE.Group;
    electronicsGroup: THREE.Group;
    electronicsDrawerGroup: THREE.Group;
    batteryGroup: THREE.Group;
    batterySlideGroup: THREE.Group;
    leftWheelMesh: THREE.Group;
    rightWheelMesh: THREE.Group;
    intakeRoller: THREE.Group;
    conveyorCleats: THREE.Group[];
    chutePivot: THREE.Group;
    dischargeGatePivot: THREE.Group;
    flagArmPivot: THREE.Group;
    flagClampPivot: THREE.Group;
    flagClampL: THREE.Mesh;
    flagClampR: THREE.Mesh;
    carriedFlagGroup: THREE.Group;
    hookArmPivot: THREE.Group;
    saddleHookGroup: THREE.Group;
    winchDrum: THREE.Mesh;
    ratchetGear: THREE.Mesh;
    winchCableRear: THREE.Mesh;
    winchCableTop: THREE.Mesh;
    winchCableDrop1: THREE.Mesh;
    winchCableDrop2: THREE.Mesh;
    ruleCageGroup: THREE.Group;
    hopperBallSlots: THREE.Mesh[];
    transitBallMeshes: THREE.Mesh[];
    hopperShellMat: THREE.MeshPhysicalMaterial;
    interactableMeshes: THREE.Mesh[];
  };
  updateKinematics: (state: RobotRigState, dt: number) => void;
  dispose: () => void;
}

const _pWinch = new THREE.Vector3();
const _pTailPulley = new THREE.Vector3();
const _pComPulley = new THREE.Vector3();
const _pDeadAnchor = new THREE.Vector3();
const _pSaddlePulley = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _yAxis = new THREE.Vector3(0, 1, 0);

function updateSegmentCylinder(
  mesh: THREE.Mesh,
  a: THREE.Vector3,
  b: THREE.Vector3
) {
  const dist = a.distanceTo(b);
  if (dist < 0.002) {
    mesh.visible = false;
    return;
  }
  mesh.visible = true;
  _vMid.copy(a).add(b).multiplyScalar(0.5);
  _vDir.subVectors(b, a).normalize();
  mesh.position.copy(_vMid);
  mesh.scale.set(1, dist, 1);
  mesh.quaternion.setFromUnitVectors(_yAxis, _vDir);
}

function addTangentBeltPair(
  parent: THREE.Group,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  beltMat: THREE.Material,
  x: number,
  y1: number,
  z1: number,
  r1: number,
  y2: number,
  z2: number,
  r2: number
) {
  const dy = y2 - y1;
  const dz = z2 - z1;
  const d = Math.hypot(dy, dz);
  if (d < 1e-4) return;
  const ny = -dz / d;
  const nz = dy / d;
  const strandGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.0024, 1));
  // Belt wrap around each pulley (not just two straight strands ending in air)
  [
    [y1, z1, r1],
    [y2, z2, r2],
  ].forEach(([py, pz, pr]) => {
    const wrap = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(pr, 0.0014, 6, 24)).rotateY(Math.PI / 2),
      beltMat
    );
    wrap.position.set(x, py, pz);
    parent.add(wrap);
  });

  [-1, 1].forEach((sgn) => {
    const ay = y1 + sgn * ny * r1;
    const az = z1 + sgn * nz * r1;
    const by = y2 + sgn * ny * r2;
    const bz = z2 + sgn * nz * r2;
    const len = Math.hypot(by - ay, bz - az);
    const strand = new THREE.Mesh(strandGeo, beltMat);
    strand.position.set(x, (ay + by) * 0.5, (az + bz) * 0.5);
    strand.scale.set(1, 1, len);
    strand.rotation.x = -Math.atan2(by - ay, bz - az);
    parent.add(strand);
  });
}

function buildMg996rPocketAssembly(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  plaPocketMat: THREE.Material,
  servoBlackMat: THREE.Material,
  aluMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  // Open cradle (bottom plate + 4 corner posts), not a solid block swallowing the servo
  const pocketOuter = new THREE.Group();
  const cradleBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.026, 0.003, 0.056)),
    plaPocketMat
  );
  cradleBase.position.set(0, -0.0235, 0);
  pocketOuter.add(cradleBase);
  const postGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.032, 0.004));
  [-0.0115, 0.0115].forEach((px) => {
    [-0.026, 0.026].forEach((pz) => {
      const post = new THREE.Mesh(postGeo, plaPocketMat);
      post.position.set(px, -0.006, pz);
      pocketOuter.add(post);
    });
  });
  const body = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0197, 0.0429, 0.0407)),
    servoBlackMat
  );
  const ears = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0197, 0.0035, 0.054)),
    servoBlackMat
  );
  ears.position.set(0, 0.006, 0);
  const screwGeo = trackGeo(new THREE.CylinderGeometry(0.002, 0.002, 0.008, 10));
  [
    [0.005, 0.0244],
    [-0.005, 0.0244],
    [0.005, -0.0244],
    [-0.005, -0.0244],
  ].forEach(([sx, sz]) => {
    const scr = new THREE.Mesh(screwGeo, aluMat);
    scr.position.set(sx, 0.0085, sz);
    grp.add(scr);
  });
  const boss = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 14)),
    servoBlackMat
  );
  boss.position.set(0, 0.0235, 0.01);
  const horn = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.009, 0.003, 0.024)),
    brassMat
  );
  horn.position.set(0, 0.0275, 0.014);

  grp.add(pocketOuter, body, ears, boss, horn);
  return grp;
}

function buildMg90sPocketAssembly(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  plaPocketMat: THREE.Material,
  servo9gMat: THREE.Material,
  brassMat: THREE.Material,
  aluMat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const pocket = new THREE.Group();
  const cradleBase9 = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.018, 0.0025, 0.035)),
    plaPocketMat
  );
  cradleBase9.position.set(0, -0.0155, 0);
  pocket.add(cradleBase9);
  const postGeo9 = trackGeo(new THREE.BoxGeometry(0.0025, 0.02, 0.003));
  [-0.0078, 0.0078].forEach((px) => {
    [-0.016, 0.016].forEach((pz) => {
      const post = new THREE.Mesh(postGeo9, plaPocketMat);
      post.position.set(px, -0.004, pz);
      pocket.add(post);
    });
  });
  const body = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0124, 0.0285, 0.0228)),
    servo9gMat
  );
  const ears = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0124, 0.0022, 0.0324)),
    servo9gMat
  );
  ears.position.set(0, 0.004, 0);
  const screwGeo = trackGeo(new THREE.CylinderGeometry(0.0014, 0.0014, 0.005, 8));
  [-0.0138, 0.0138].forEach((sz) => {
    const s = new THREE.Mesh(screwGeo, aluMat);
    s.position.set(0, 0.0055, sz);
    grp.add(s);
  });
  const horn = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.0025, 0.016)),
    brassMat
  );
  horn.position.set(0, 0.0165, 0.006);
  grp.add(pocket, body, ears, horn);
  return grp;
}

export function createThingBotHG1(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): ThingBotHG1Model {
  const root = new THREE.Group();
  root.name = 'ThingBot_HG1_PLA_3DPrint';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const plaTrussDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x263140,
      metalness: 0.04,
      roughness: 0.64,
    })
  );
  const plaTrussLightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbe4ee,
      metalness: 0.04,
      roughness: 0.56,
    })
  );
  const plaAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.06,
      roughness: 0.5,
    })
  );
  const aluFrameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.86,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
    })
  );
  const steelShaftMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
    })
  );
  const darkAnodizedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.65,
      roughness: 0.44,
    })
  );
  const servo996BlackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.18,
      roughness: 0.46,
    })
  );
  const servo9gBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.12,
      roughness: 0.42,
    })
  );
  const evaBumperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.0,
      roughness: 0.95,
    })
  );
  const rubberTireMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.tireTreadColor,
      metalness: 0.02,
      roughness: 0.88,
    })
  );
  const softFoamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.02,
      roughness: 0.92,
    })
  );
  const siliconeLipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      metalness: 0.05,
      roughness: 0.78,
    })
  );
  const pcbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.pcbColor,
      metalness: 0.25,
      roughness: 0.52,
    })
  );
  const ubecMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      metalness: 0.22,
      roughness: 0.45,
    })
  );
  const ps2RxMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.14,
      roughness: 0.52,
    })
  );
  const batteryMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.18,
      roughness: 0.34,
    })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.88,
      roughness: 0.24,
    })
  );
  const redSwitchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.12,
      roughness: 0.44,
    })
  );
  const hopperShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.04,
      roughness: 0.1,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.62,
      ior: 1.49,
      thickness: 0.002,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const petSheetMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.04,
      roughness: 0.14,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const cableMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.08,
      roughness: 0.65,
    })
  );
  const wireBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.06,
      roughness: 0.72,
    })
  );

  const interactableMeshes: THREE.Mesh[] = [];
  const registerGroup = (
    group: THREE.Group,
    subsystemId: string,
    assemblyOrder: number,
    explodeOffset: THREE.Vector3
  ) => {
    group.userData.subsystemId = subsystemId;
    group.userData.assemblyOrder = assemblyOrder;
    group.userData.basePos = group.position.clone();
    group.userData.explodeOffset = explodeOffset.clone();
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        // 19/12 perf: 516 of 520 robot meshes used to cast shadows, so every
        // frame drew the robot twice (shadow pass + colour pass, >1100 draw
        // calls with the arena) -- the visible stutter on school GPUs.
        // Screws, posts and wires under ~36 mm across cast no readable shadow
        // in a 1536 px map covering 4 m, so only larger parts cast.
        m.geometry.computeBoundingSphere();
        const r = (m.geometry.boundingSphere?.radius ?? 0) *
          Math.max(m.scale.x, m.scale.y, m.scale.z);
        m.castShadow = r > 0.018;
        m.receiveShadow = true;
        m.userData.subsystemId = subsystemId;
        m.layers.enable(1);
        interactableMeshes.push(m);
      }
    });
  };

  // =====================================================================
  // STEP 1: G01 MONOLITHIC U-SHAPED PLA TRUSS CHASSIS (275×265) + Ø10 TUBE + EVA
  // Open U-mouth: |X| <= 118 mm, Y_doc < 105 mm (z > 0.0275), Z 2.5..42 mm is 100% CLEAR!
  // =====================================================================
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  // Side rails notched cleanly around Ø65×20 wheel well (z ∈ [-0.078, -0.007])
  // Outer edge ±0.1375, inner edge ±0.1255 (> 0.118!)
  const frontRailGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.018, 0.139));
  const rearRailGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.018, 0.054));
  const wheelBridgeGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.01, 0.084));
  [-1, 1].forEach((s) => {
    const fRail = new THREE.Mesh(frontRailGeo, plaTrussDarkMat);
    fRail.position.set(s * 0.1315, 0.021, 0.063); // z = -0.0065 .. +0.1325
    const rRail = new THREE.Mesh(rearRailGeo, plaTrussDarkMat);
    rRail.position.set(s * 0.1315, 0.021, -0.1055); // z = -0.1325 .. -0.0785
    const bridge = new THREE.Mesh(wheelBridgeGeo, plaTrussDarkMat);
    bridge.position.set(s * 0.1315, 0.074, -0.0425); // underside y69 = 4 mm clear of Ø65 tyre top (was 1 mm)
    chassisGroup.add(fRail, rRail, bridge);
    // Bridge end posts down to the side rails (bridge was floating)
    [-0.081, -0.004].forEach((pz) => {
      const post = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.012, 0.048, 0.01)),
        plaTrussDarkMat
      );
      post.position.set(s * 0.1315, 0.048, pz);
      chassisGroup.add(post);
    });
  });

  // Front U-corner gussets & EVA pads strictly outside |X| = 118.5 mm (237 mm open mouth!)
  const frontCornerGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.022, 0.018));
  const leadInCheekGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.026, 0.03));
  const evaNoseGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.02, 0.014));
  const evaRearCornerGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.022, 0.018));
  [-1, 1].forEach((s) => {
    const fc = new THREE.Mesh(frontCornerGeo, plaTrussDarkMat);
    fc.position.set(s * 0.1285, 0.022, 0.1235); // X 119.5..137.5
    // Beveled inner cheek guide strictly >= |X| 118.2 mm funneling off-center balls toward roller
    const guide = new THREE.Mesh(leadInCheekGeo, plaAccentMat);
    guide.position.set(s * 0.1235, 0.021, 0.114);
    guide.rotation.y = s * 0.14;
    const evaF = new THREE.Mesh(evaNoseGeo, evaBumperMat);
    evaF.position.set(s * 0.1285, 0.016, 0.128); // X 119.5..137.5, EVA face z+135 proud of frame nose +132.5 (sacrificial)
    const evaR = new THREE.Mesh(evaRearCornerGeo, evaBumperMat);
    evaR.position.set(s * 0.1315, 0.022, -0.1235);
    chassisGroup.add(fc, guide, evaF, evaR);
  });

  // Mid cross beam & Ø10 Aluminum Axle Tube at Y_doc=175 (z=-0.0425, behind Y105 clear zone!)
  // Mid beam lowered (y10..24) and widened to the rail inner faces (x+-125.5, was 18.5 mm short/side);
  // battery tray rides above it. Tube shortened to x+-110 so it no longer pierces the wheels.
  const midCrossBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.251, 0.014, 0.028)),
    plaTrussDarkMat
  );
  midCrossBeam.position.set(0, 0.017, -0.0425);

  const aluMidTube = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.22, 16)).rotateZ(Math.PI / 2),
    aluFrameMat
  );
  aluMidTube.position.set(0, 0.017, -0.0425);

  // Cross beam under the conveyor at z-6 (Y_doc 138.5, behind the intake mouth):
  // top y18, cleat-return tips are at y>=24 there. Ties the two U legs together.
  const underConvBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.251, 0.012, 0.012)),
    plaTrussDarkMat
  );
  underConvBeam.position.set(0, 0.012, -0.02); // 19/12: z-6 -> z-20, top y18, 9.3 mm under return paddle tips (n-36)
  chassisGroup.add(underConvBeam);
  // Node blocks where beams meet the rails / cassette line
  [-0.119, 0.119].forEach((nx) => {
    [-0.02, -0.0425].forEach((nz) => {
      const node = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.016, 0.02, 0.02)),
        plaTrussDarkMat
      );
      node.position.set(nx, 0.016, nz);
      chassisGroup.add(node);
    });
  });

  // Rear structural truss beam + open diagonal lattice behind z=-0.0425
  const rearCrossBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.275, 0.022, 0.014)),
    plaTrussDarkMat
  );
  rearCrossBeam.position.set(0, 0.024, -0.1255);

  const trussDiagGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.008, 0.13));
  [-0.062, 0.062].forEach((tx, idx) => {
    const d1 = new THREE.Mesh(trussDiagGeo, plaTrussDarkMat);
    d1.position.set(tx, 0.016, -0.084);
    d1.rotation.y = (idx === 0 ? 1 : -1) * 0.42;
    chassisGroup.add(d1);
  });

  chassisGroup.add(midCrossBeam, aluMidTube, rearCrossBeam);
  registerGroup(chassisGroup, 'chassis', 1, new THREE.Vector3(0, -0.09, 0));

  // =====================================================================
  // STEP 2: TT MOTOR CASSETTES (3mm WALL) + WHEELS Ø65×20 + CASTERS (Y≥118)
  // =====================================================================
  const drivetrainGroup = new THREE.Group();
  root.add(drivetrainGroup);

  const ttBodyGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.018, 0.07));
  const cassetteFrameGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.003, 0.076)); // cradle floor, not solid
  const cassetteClampGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.007, 0.028));
  const driveAxleGeo = trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.042, 12)).rotateZ(Math.PI / 2);

  [-1, 1].forEach((side) => {
    const cx = side * 0.088;
    const cassette = new THREE.Mesh(cassetteFrameGeo, plaTrussDarkMat);
    cassette.position.set(cx, 0.02, -0.0425);
    [-0.079, -0.006].forEach((ez) => {
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.026, 0.003)), plaTrussDarkMat);
      cap.position.set(cx, 0.032, ez);
      drivetrainGroup.add(cap);
    });
    [-0.0145, 0.0145].forEach((ox) => {
      const cheek = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.014, 0.076)), plaTrussDarkMat);
      cheek.position.set(cx + ox, 0.026, -0.0425);
      drivetrainGroup.add(cheek);
    });
    const wheelBrg = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.005, 16)).rotateZ(Math.PI / 2),
      steelShaftMat
    );
    wheelBrg.position.set(side * 0.108, 0.0325, -0.0425);
    const wheelBrgPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.005, 0.026, 0.012)), plaTrussDarkMat);
    wheelBrgPost.position.set(side * 0.108, 0.014, -0.0425);
    drivetrainGroup.add(wheelBrg, wheelBrgPost);
    const lockBridge = new THREE.Mesh(cassetteClampGeo, plaAccentMat);
    lockBridge.position.set(cx, 0.048, -0.0425);
    const ttMotor = new THREE.Mesh(ttBodyGeo, plaAccentMat);
    ttMotor.position.set(cx, 0.0325, -0.0425);
    // Visible drive axle coupling TT gearbox at X±88 to wheel hub at X±122
    const axle = new THREE.Mesh(driveAxleGeo, steelShaftMat);
    axle.position.set(side * 0.105, 0.0325, -0.0425);
    const boltL = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0022, 0.0022, 0.036, 10)),
      steelShaftMat
    );
    boltL.position.set(cx, 0.03, -0.034); // into mid beam z-56.5..-28.5
    const boltR = boltL.clone();
    boltR.position.set(cx, 0.03, -0.051);
    drivetrainGroup.add(cassette, lockBridge, ttMotor, axle, boltL, boltR);
  });

  const buildWheel = (side: -1 | 1) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(side * 0.122, 0.0325, -0.0425);
    const tireGeo = trackGeo(new THREE.CylinderGeometry(0.0325, 0.0325, 0.019, 28));
    tireGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, rubberTireMat);
    const plaRimGeo = trackGeo(new THREE.CylinderGeometry(0.0255, 0.0255, 0.02, 24));
    plaRimGeo.rotateZ(Math.PI / 2);
    const plaRim = new THREE.Mesh(plaRimGeo, plaTrussLightMat);
    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.0215, 0.006, 0.046));
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(spokeGeo, plaAccentMat);
      sp.rotation.x = (s * Math.PI) / 3;
      wGroup.add(sp);
    }
    const centerBoss = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.023, 14)).rotateZ(Math.PI / 2),
      plaTrussDarkMat
    );
    wGroup.add(tire, plaRim, centerBoss);
    return wGroup;
  };
  const leftWheelMesh = buildWheel(1);
  const rightWheelMesh = buildWheel(-1);
  drivetrainGroup.add(leftWheelMesh, rightWheelMesh);

  // 4 Ball Casters Ø26 at Y_doc=118 (z=+0.0145) & Y_doc=245 (z=-0.1125), X±123 -> 100% OUTSIDE |X|<=118, Y<105!
  // O24 ball casters TOUCHING the floor (centre y12, was hanging 2 mm).
  // Front z+6 (Y_doc 126.5, housing Y114.5..138.5: outside Y<105 ball corridor, was 1.5 mm in);
  // rear z-89 (clear of wheel z-75 and column foot z-102.5, was sunk in the foot).
  const casterHousingGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.01, 16));
  const casterBallGeo = trackGeo(new THREE.SphereGeometry(0.012, 16, 12));
  [
    [0.124, 0.006],
    [-0.124, 0.006],
    [0.124, -0.089],
    [-0.124, -0.089],
  ].forEach(([cx, cz]) => {
    const h = new THREE.Mesh(casterHousingGeo, plaTrussDarkMat);
    h.position.set(cx, 0.021, cz);
    const b = new THREE.Mesh(casterBallGeo, steelShaftMat);
    b.position.set(cx, 0.012, cz); // bottom y0, same plane as the O65 wheels
    drivetrainGroup.add(h, b);
  });

  registerGroup(drivetrainGroup, 'chassis', 2, new THREE.Vector3(0, -0.04, 0.06));

  // =====================================================================
  // STEP 3: REAR LOW WINCH ASSEMBLY (inside rear bumper Z=-0.1325, M4 + GT2 6:1 + Ø44 RATCHET)
  // =====================================================================
  const winchGroup = new THREE.Group();
  root.add(winchGroup);

  const winchZ = -0.086; // GT2 pulley r28 -> z-114, clear of rear beam z-118.5..-132.5 (was piercing it)
  const winchY = 0.04; // pulley top y68, under electronics box bottom y70
  const winchAluCheekGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.042, 0.038));
  const winchPlaMountGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.044, 0.042));
  [-1, 1].forEach((s) => {
    const aluCheek = new THREE.Mesh(winchAluCheekGeo, aluFrameMat);
    aluCheek.position.set(s * 0.024, winchY, winchZ);
    const plaBoss = new THREE.Mesh(winchPlaMountGeo, plaTrussDarkMat);
    plaBoss.position.set(s * 0.029, winchY, winchZ);
    winchGroup.add(aluCheek, plaBoss);
  });

  const winchShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.104, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  winchShaft.position.set(-0.006, winchY, winchZ); // x-58..+46: pulley, cheeks, drum, ratchet all on it

  const winchDrum = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.034, 18)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  winchDrum.position.set(0, winchY, winchZ);

  const flangeGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.003, 18)).rotateZ(Math.PI / 2);
  const flangeL = new THREE.Mesh(flangeGeo, aluFrameMat);
  flangeL.position.set(0.017, winchY, winchZ);
  const flangeR = new THREE.Mesh(flangeGeo, aluFrameMat);
  flangeR.position.set(-0.017, winchY, winchZ);
  const tailGuideRoller = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.016, 14)).rotateZ(Math.PI / 2),
    brassMat
  );
  tailGuideRoller.position.set(0, 0.052, -0.128); // cable guide in the z-128 cable plane

  [-0.012, 0.012].forEach((gx) => {
    const cheek = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.034, 0.008)), aluFrameMat);
    cheek.position.set(gx, 0.038, -0.128);
    winchGroup.add(cheek);
  });
  [-0.024, 0.024].forEach((bx) => {
    const br = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.005, 16)).rotateZ(Math.PI / 2),
      steelShaftMat
    );
    br.position.set(bx, winchY, winchZ);
    winchGroup.add(br);
  });
  const ratchetGear = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 18)).rotateZ(Math.PI / 2),
    redSwitchMat
  );
  ratchetGear.position.set(0.038, winchY, winchZ); // r22 -> z-108, clear of rear beam
  const ratchetPawl = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.004, 0.006, 0.022)),
    steelShaftMat
  );
  ratchetPawl.position.set(0.038, 0.063, winchZ + 0.008);
  ratchetPawl.rotation.x = 0.28;
  const pawlPin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.002, 0.002, 0.012, 8)).rotateZ(Math.PI / 2),
    brassMat
  );
  pawlPin.position.set(0.032, 0.065, winchZ + 0.016);
  const pawlBracket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.016, 0.004, 0.006)), aluFrameMat);
  pawlBracket.position.set(0.028, 0.065, winchZ + 0.016);
  winchGroup.add(pawlBracket);

  // GT2 6:1 (16T motor pulley -> 96T drum pulley + true tangent belt strands + M4 cassette)
  const gt2Large = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 24)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  gt2Large.position.set(-0.0505, winchY, winchZ); // belt plane x-50.5; r28 max n-65.6, well below return tips n-36
  const gt2Small = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 12)).rotateZ(Math.PI / 2),
    brassMat
  );
  gt2Small.position.set(-0.0505, 0.033, -0.048);
  addTangentBeltPair(
    winchGroup,
    trackGeo,
    darkAnodizedMat,
    -0.0505,
    winchY,
    winchZ,
    0.027,
    0.033,
    -0.048,
    0.0055
  );

  // M4 RELOCATED 19/12 (was x-83..-61 y41..59 z-83..-13, front-top corner n-20.2 inside
  // the return paddle band n-12..-36 at paddle x-70..-54). New: body centre
  // x-59 y33 z-77 = x-70..-48, y24..42, z-112..-42, low under the electronics box
  // (bottom y70, z-116..-70; legs x+-85 clear). Worst corner (y42,z-42) is n-53.8:
  // 17.8 mm clear of return paddle tips n-36 and below the full-width base bar n-12..-3.
  // Wheel cassette inner cheek x-72 (2 mm clear), battery tray x-41 (7 mm), rear beam
  // z-118.5 (6.5 mm), sits on mid-beam top y24 at the front. Output y33 z-48, GT2
  // plane x-50.5, centre distance 38.6 mm to the r28 drum pulley (radii 33.5: short
  // belt, small-pulley wrap/tension must be checked on the real kit; notch the left
  // battery rail x-46.5..-41.5 at z-58..-46 for the 6 mm pulley, 1 mm nominal).
  const m4Bracket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.028, 0.003, 0.074)),
    plaTrussDarkMat
  );
  m4Bracket.position.set(-0.059, 0.0225, -0.077); // cradle floor under body y24..42
  [-0.105, -0.062].forEach((pz) => {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.024, 0.02, 0.004)), plaTrussDarkMat);
    post.position.set(-0.059, 0.012, pz);
    winchGroup.add(post);
  });
  const m4Motor = new THREE.Mesh(ttBodyGeo, plaAccentMat);
  m4Motor.position.set(-0.059, 0.033, -0.077);
  const m4DriveShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.014, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  m4DriveShaft.position.set(-0.048, 0.033, -0.048); // TT output -> 16T pulley x-50.5, bearing post below
  const m4ShaftPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.03, 0.008)), plaTrussDarkMat);
  m4ShaftPost.position.set(-0.044, 0.016, -0.048); // outboard shaft support (notch battery rail here)
  winchGroup.add(m4ShaftPost);

  winchGroup.add(
    winchShaft,
    winchDrum,
    flangeL,
    flangeR,
    tailGuideRoller,
    ratchetGear,
    ratchetPawl,
    pawlPin,
    gt2Large,
    gt2Small,
    m4Bracket,
    m4Motor,
    m4DriveShaft
  );
  registerGroup(winchGroup, 'climber', 3, new THREE.Vector3(0, -0.02, -0.16));

  // =====================================================================
  // STEP 4: Ø60 SOFT ROLLER, B13 PET SCOOP (0.65 mm @ Z1.5) & 62° CONVEYOR + COMB DEFLECTOR (M3)
  // =====================================================================
  const intakeGroup = new THREE.Group();
  root.add(intakeGroup);

  // B13 Curved Clear PET Scoop: 0.65 mm thick, flat chamfered front lip at Z=1.5 mm (< Z2.5!)
  const b13Flat = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.232, 0.00065, 0.068)),
    petSheetMat
  );
  b13Flat.position.set(0, 0.00182, 0.097); // z=+63..+131: lip 1.5 mm behind nose +132.5 (was 8.5 mm back)
  const b13Shape = new THREE.Shape();
  b13Shape.moveTo(0.064, 0.0015);
  b13Shape.lineTo(0.0317, 0.0288); // 19/12: tooth tip 16 mm from low shaft (base bar r12 passes, 3.9 mm)
  b13Shape.lineTo(0.0317, 0.02945);
  b13Shape.lineTo(0.064, 0.00215);
  b13Shape.closePath();
  // COMB, not a solid sheet (19/12 audit): the solid curved B13 passed 3.6 mm from the
  // low shaft, deep inside the cleat sweep (tip r25) — solid cleats would smash it.
  // 4 PET teeth 8 mm wide sit in the 12 mm gaps between the 5 cleat segments
  // (2 mm side clearance each side: print/shaft tolerance must stay under that),
  // plus outer strips outboard of the cleats. Ball support between teeth is a
  // prototype question, not proven here.
  intakeGroup.add(b13Flat);
  // 19/12 teeth for the 5 paddles (x 0/+-31/+-62, 16 wide): teeth 8 wide at
  // x-50..-42, -19.5..-11.5, +11.5..+19.5, +42..+50 (>=3 mm paddle clearance) + outer strips.
  [
    [-0.046, 0.008],
    [-0.0155, 0.008],
    [0.0155, 0.008],
    [0.046, 0.008],
    // 19/12 new geometry: outer strips x95..116 REMOVED - the cleat arms now sweep
    // r17.8 at x+-99 and would smash them. Tooth roots clamp under the PET z60..68.
  ].forEach(([cx, w]) => {
    const toothGeo = trackGeo(
      new THREE.ExtrudeGeometry(b13Shape, { depth: w, bevelEnabled: false })
    );
    toothGeo.rotateY(-Math.PI / 2); // extrusion now runs -x from the origin
    const tooth = new THREE.Mesh(toothGeo, petSheetMat);
    tooth.position.set(cx + w / 2, 0, 0);
    intakeGroup.add(tooth);
  });
  // PET side clamps + screws: 19/12 moved to x+-(118..124), OUT of the forbidden
  // mouth zone |x|<=118 (old x108..118 clamps sat inside it)
  [-0.121, 0.121].forEach((cx) => {
    const clamp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.006, 0.004, 0.05)), plaTrussDarkMat);
    clamp.position.set(cx, 0.004, 0.098);
    intakeGroup.add(clamp);
    [0.082, 0.114].forEach((sz) => {
      const scr = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0018, 0.0018, 0.006, 8)), steelShaftMat);
      scr.position.set(cx, 0.005, sz);
      intakeGroup.add(scr);
    });
  });
  // Lead-in guide cheeks: roller width x+-116 (z+70) funnelled to conveyor bore x+-98 (z+20).
  // Kills the ~19 mm dead strip each side. Top y48, below roller centre.
  [-1, 1].forEach((sgn) => {
    const guide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.042, 0.056)), plaAccentMat);
    guide.position.set(sgn * 0.107, 0.027, 0.045);
    guide.rotation.y = sgn * 0.328; // 18.8 deg in plan
    intakeGroup.add(guide);
  });

  // Ø60 Intake Roller at Y38 Z66 (z=+0.0945, y=0.066, clearance 36 mm above mat)
  const intakeRoller = new THREE.Group();
  intakeRoller.position.set(0, 0.0682, 0.0945); // gap to PET top y2.15: 68.2-30-2.15 = 36.05 mm (was 33.85, stripes 32.8)
  const rollerShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.27, 12)).rotateZ(Math.PI / 2), // x+-135 inside 275 frame (was +-139)
    steelShaftMat
  );
  const plaCore = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.242, 18)).rotateZ(Math.PI / 2),
    plaTrussLightMat
  );
  const foamMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.234, 24)).rotateZ(Math.PI / 2),
    softFoamMat
  );
  const flushStripeGeo = trackGeo(new THREE.BoxGeometry(0.235, 0.004, 0.005));
  for (let s = 0; s < 6; s++) {
    const stripe = new THREE.Mesh(flushStripeGeo, siliconeLipMat);
    const ang = (s * Math.PI) / 3;
    stripe.position.set(0, Math.sin(ang) * 0.028, Math.cos(ang) * 0.028); // flush: outer r30, no extra pinch
    stripe.rotation.x = -ang;
    intakeRoller.add(stripe);
  }
  intakeRoller.add(rollerShaft, plaCore, foamMesh);
  intakeGroup.add(intakeRoller);

  // 625 Ball Bearings at Roller Ends (Ø16 mm)
  const bearingGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.005, 16)).rotateZ(Math.PI / 2);
  [-0.13, 0.13].forEach((bx) => {
    const br = new THREE.Mesh(bearingGeo, steelShaftMat);
    br.position.set(bx, 0.0682, 0.0945);
    intakeGroup.add(br);
    // Bearing pedestal filling the side-frame cutout (625 was floating in a hole)
    const ped = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.005, 0.075, 0.026)), plaTrussDarkMat);
    ped.position.set(bx, 0.045, 0.0945);
    const pedFoot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.005, 0.006, 0.05)), plaTrussDarkMat);
    pedFoot.position.set(bx, 0.01, 0.0945);
    intakeGroup.add(ped, pedFoot);
  });

  // B12 Clear PET Upper Guard
  const b12Guard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.242, 0.002, 0.065)),
    petSheetMat
  );
  b12Guard.position.set(0, 0.11, 0.092); // above roller top y98.2
  b12Guard.rotation.x = 0.22;
  intakeGroup.add(b12Guard);

  // 62 deg conveyor, NEW GEOMETRY 19/12 (docs/HINH-HOC-CUM-BONG-MOI-19-12.md).
  // s = along bed from low shaft, n = bed normal toward nose, both mm in snPos().
  // Shafts n0, centres 222, belts x+-106 pitch r11 outside the x+-97 PET bed,
  // cheeks x+-(111.5..114.5). No cross rod through the belt loop (loop bore is
  // only n+-4.6): bed sits on side ledges, top cross members are the 2 comb rods,
  // curtain bar and chute-lip bar.
  const lowPos = CONVEYOR_LOW_POS;
  const highPos = CONVEYOR_HIGH_POS;
  const auxShaftPos = new THREE.Vector3(0, 0.118, -0.0464); // s100 n-22, belts x+118.5
  const convVec = highPos.clone().sub(lowPos);
  const convLen = convVec.length(); // 0.222 m
  const convAngle = Math.atan2(convVec.y, -convVec.z);
  const convNormalUp = new THREE.Vector3(0, Math.cos(convAngle), Math.sin(convAngle));
  const snPos = (sMm: number, nMm: number, x = 0) =>
    lowPos.clone().addScaledVector(convVec, sMm / 222).addScaledVector(convNormalUp, nMm / 1000).setX(x);
  // Box in conveyor frame: w=x, h=n, len=s (metres), centred at (sMm, nMm, x)
  const convBox = (w: number, h: number, len: number, sMm: number, nMm: number, x: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, len)), mat);
    m.position.copy(snPos(sMm, nMm, x));
    m.rotation.x = convAngle;
    intakeGroup.add(m);
    return m;
  };
  const drivePulley = (x: number, y: number, z: number, r: number, w = 0.006) => {
    // PU O4 pulley: groove bottom pitch-2, flanges pitch+3 in CAD; pitch disc here
    const m = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(r, r, w, 18)).rotateZ(Math.PI / 2),
      plaAccentMat
    );
    m.position.set(x, y, z);
    intakeGroup.add(m);
    return m;
  };

  // Shafts O5 (low x+-118 in s-6..+2 tension slots, high x+-124: M3 pulley left,
  // aux-drive pulley right) + 625 bearings in the cheeks x+-113 + belt pulleys x+-106
  // (groove r9 x103..109, flanges r14 x101..103 / 109..111, M3 set screw + shaft flat)
  const grooveGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 18)).rotateZ(Math.PI / 2);
  const convFlangeGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.002, 18)).rotateZ(Math.PI / 2);
  const spinPulleys: THREE.Mesh[] = [];
  [lowPos, highPos].forEach((pos, idx) => {
    const shaft = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, idx === 1 ? 0.248 : 0.236, 12)).rotateZ(Math.PI / 2),
      steelShaftMat
    );
    shaft.position.copy(pos);
    intakeGroup.add(shaft);
    [-1, 1].forEach((sgn) => {
      const groove = new THREE.Mesh(grooveGeo, plaAccentMat);
      groove.position.set(sgn * 0.106, pos.y, pos.z);
      intakeGroup.add(groove);
      if (sgn === 1) spinPulleys.push(groove);
      [0.102, 0.11].forEach((fx) => {
        const fl = new THREE.Mesh(convFlangeGeo, plaAccentMat);
        fl.position.set(sgn * fx, pos.y, pos.z);
        intakeGroup.add(fl);
      });
      const br = new THREE.Mesh(bearingGeo, steelShaftMat);
      br.position.set(sgn * 0.113, pos.y, pos.z); // 625 in cheek, cap + 2x M3
      intakeGroup.add(br);
    });
  });
  const [lowerPulley, upperPulley] = spinPulleys;

  // Cheeks PLA 3.0 x+-(111.5..114.5). s-n profile (-16,-14) (244,-14) (276,30)
  // (276,64) (228,64) (205,48) (40,48) (8,26) (-14,20) (-16,8), converted to (z,y)
  // with the front-caster notch cut in (only y>=30 at z-10..+24). Hopper wall x115
  // screws straight to the cheek over a 0.5 shim (tabs in the hopper group).
  const cheekShape = new THREE.Shape();
  [
    [0.0095, 0.03], [-0.1069, 0.2489], [-0.0831, 0.2978], [-0.0531, 0.3137],
    [-0.0305, 0.2714], [-0.0339, 0.2435], [0.0436, 0.0979], [0.0392, 0.0593],
    [0.0442, 0.037], [0.0346, 0.0296], [0.024, 0.024], [0.024, 0.03],
  ].forEach(([z, y], i) => (i === 0 ? cheekShape.moveTo(z, y) : cheekShape.lineTo(z, y)));
  cheekShape.closePath();
  const cheekGeo = trackGeo(new THREE.ExtrudeGeometry(cheekShape, { depth: 0.003, bevelEnabled: false }));
  cheekGeo.rotateY(-Math.PI / 2); // extrusion -x
  [0.1145, -0.1115].forEach((cx) => {
    const cheek = new THREE.Mesh(cheekGeo, plaTrussDarkMat);
    cheek.position.set(cx, 0, 0);
    intakeGroup.add(cheek);
  });
  // Fixed-coordinate support frame (same numbers on the car and the prototype bench):
  // front ears x+-(114.5..134) y79..88 z-26..-14 onto the wheel bridge (2x M3 at
  // x+-124, z-23/-17); rear legs x+-(111.5..114.5) z-90..-82 y34..209 (behind the
  // wheel, over the rear caster) with feet y30..34 to the rear rail (M3 x+-128).
  [-1, 1].forEach((sgn) => {
    const ear = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.0195, 0.009, 0.012)), plaTrussDarkMat);
    ear.position.set(sgn * 0.12425, 0.0835, -0.02);
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.175, 0.008)), plaTrussDarkMat);
    leg.position.set(sgn * 0.113, 0.1215, -0.086);
    const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.0225, 0.004, 0.008)), plaTrussDarkMat);
    foot.position.set(sgn * 0.12275, 0.032, -0.086);
    intakeGroup.add(ear, leg, foot);
  });

  // PET bed 2 mm x+-97, s19..204, n-1..+1 (ends pulled back for the cleat sweep),
  // on side ledges x+-(94..111.5) n-3.5..-1 at s35/95/155/195 - NO rod across the loop
  convBox(0.194, 0.002, 0.185, 111.5, 0, 0, petSheetMat);
  [-1, 1].forEach((sgn) => {
    [35, 95, 155, 195].forEach((sMm) => convBox(0.0175, 0.0025, 0.012, sMm, -2.25, sgn * 0.10275, plaTrussDarkMat));
    // Ball guides PLA 3.0 x+-(98..101), n+20..35, s20..200 (2.2 over the cleat arms
    // n17.8, across ball centre n21) + tabs n35..38 to the cheeks at s40/110/180
    convBox(0.003, 0.015, 0.18, 110, 27.5, sgn * 0.0995, plaAccentMat);
    [40, 110, 180].forEach((sMm) => convBox(0.0105, 0.003, 0.012, sMm, 36.5, sgn * 0.10625, plaTrussDarkMat));
    // PU O4 belt, pitch r11: top run n+11, return n-11, wraps on both pulleys
    [11, -11].forEach((nMm) => convBox(0.004, 0.004, convLen, 111, nMm, sgn * 0.106, cableMat));
    [lowPos, highPos].forEach((pos) => {
      const wrap = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.011, 0.002, 6, 20)).rotateY(Math.PI / 2),
        cableMat
      );
      wrap.position.set(sgn * 0.106, pos.y, pos.z);
      intakeGroup.add(wrap);
    });
  });

  // B19 hopper back plate (unchanged): PET 2 x+-97, n+45..47, s35..196; top end
  // s196 = chute lip y234.2 z-32.3. Side tabs x+-(97..111.5) at s60/150 to the cheeks
  convBox(0.194, 0.002, 0.161, 115.5, 46, 0, petSheetMat);
  [-1, 1].forEach((sgn) =>
    [60, 150].forEach((sMm) => convBox(0.0145, 0.003, 0.012, sMm, 46.5, sgn * 0.10425, plaTrussDarkMat))
  );
  const chuteLipNose = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.196, 12)).rotateZ(Math.PI / 2),
    petSheetMat
  );
  chuteLipNose.position.set(0, 0.2342, -0.0323); // R4 lip; model ball-centre margin +2.7 mm ONLY
  intakeGroup.add(chuteLipNose);

  // Roller drive, all in belt plane x+118.5 (was x+108, inside the new belt/shoes):
  // open PU O4 high shaft r12 -> aux r12 (1:1, centres 124.0), CROSSED PU O4 aux r10
  // -> roller r14 (centres 149.4) so the roller counter-rotates and sucks balls in:
  // 124 rpm, 0.39 m/s surface. Aux shaft O5 s100 n-22, x+110..+124, 625 in a bracket
  // on the right cheek, +-6 tension slot.
  const auxShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.014, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  auxShaft.position.set(0.117, auxShaftPos.y, auxShaftPos.z);
  intakeGroup.add(auxShaft);
  convBox(0.003, 0.02, 0.03, 100, -18, 0.112, plaTrussDarkMat); // aux bracket off the cheek edge n-14
  const auxBr = new THREE.Mesh(bearingGeo, steelShaftMat);
  auxBr.position.set(0.112, auxShaftPos.y, auxShaftPos.z);
  intakeGroup.add(auxBr);
  drivePulley(0.1185, highPos.y, highPos.z, 0.012);
  drivePulley(0.1185, auxShaftPos.y, auxShaftPos.z, 0.012, 0.004);
  drivePulley(0.1185, auxShaftPos.y, auxShaftPos.z, 0.01, 0.008); // double pulley, crossed groove
  drivePulley(0.1185, 0.0682, 0.0945, 0.014, 0.005); // on the roller shaft, inside its 625 x+130
  addTangentBeltPair(
    intakeGroup, trackGeo, darkAnodizedMat, 0.1185,
    highPos.y, highPos.z, 0.012, auxShaftPos.y, auxShaftPos.z, 0.012
  );
  const crossStrandGeo = trackGeo(new THREE.CylinderGeometry(0.002, 0.002, 1, 8));
  const crossBelt1 = new THREE.Mesh(crossStrandGeo, cableMat);
  updateSegmentCylinder(
    crossBelt1,
    new THREE.Vector3(0.1185, auxShaftPos.y + 0.01, auxShaftPos.z),
    new THREE.Vector3(0.1185, 0.0682 - 0.014, 0.0945)
  );
  const crossBelt2 = new THREE.Mesh(crossStrandGeo, cableMat);
  updateSegmentCylinder(
    crossBelt2,
    new THREE.Vector3(0.1185, auxShaftPos.y - 0.01, auxShaftPos.z),
    new THREE.Vector3(0.1185, 0.0682 + 0.014, 0.0945)
  );
  intakeGroup.add(crossBelt1, crossBelt2);

  // 8 cleats, 64.1 mm pitch (64.1-3.6 = 60.5 pocket: exactly 1 ball per pocket).
  // Group origin rides the belt pitch r11, so local y = n-11. Low base bar x+-100.5
  // n+4.6..7.6 (under comb tips n+9.5); 5 PLA paddles to n+33 + soft tips n+33..36,
  // paddles pulled x+-70 -> +-68 (cassette clamp cap reaches x70: 2.0 x clearance);
  // outboard arms x+-(97.5..100.5), ears x+-(100.5..108.5) n+14.8..17.8 over the
  // pulley flanges r14 (0.80 clearance, tightest in the unit), belt shoes
  // x+-(103.5..108.5) n+10.2..17.8 clamping the PU belt (M3 from top; shoe slip on
  // round PU is a prototype test - fallback is a O2 pin through the belt).
  const conveyorCleats: THREE.Group[] = [];
  for (let c = 0; c < 8; c++) {
    const cleat = new THREE.Group();
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.201, 0.003, 0.0036)), plaTrussLightMat);
    base.position.y = -0.0049; // n+4.6..7.6
    cleat.add(base);
    [
      [-0.061, 0.014], [-0.031, 0.016], [0, 0.016], [0.031, 0.016], [0.061, 0.014],
    ].forEach(([cx, w]) => {
      const paddle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.0284, 0.0036)), plaTrussLightMat);
      paddle.position.set(cx, 0.0078, 0); // n+4.6..33, R3 root in CAD
      const tip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.003, 0.0036)), siliconeLipMat);
      tip.position.set(cx, 0.0235, 0); // soft silicone/TPU n+33..36, replaceable
      cleat.add(paddle, tip);
    });
    [-1, 1].forEach((sgn) => {
      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.0132, 0.008)), plaTrussLightMat);
      arm.position.set(sgn * 0.099, 0.0002, 0); // n+4.6..17.8
      const ear = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.008, 0.003, 0.008)), plaTrussLightMat);
      ear.position.set(sgn * 0.1045, 0.0053, 0); // n+14.8..17.8, over flange r14
      const shoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.005, 0.0076, 0.014)), plaTrussDarkMat);
      shoe.position.set(sgn * 0.106, 0.003, 0); // n+10.2..17.8, O4.4 groove on the belt
      cleat.add(arm, ear, shoe);
    });
    intakeGroup.add(cleat);
    conveyorCleats.push(cleat);
  }

  // COMB DEFLECTOR (face unchanged 19/12): EVA 2 mm s=215.2+0.65n, now n+9.5..56
  // (low end y239.9 z-75.5, top y288.4 z-48.7) so the low cleat base n+7.6 passes
  // under the finger tips; PLA 15 mm behind the EVA. 6 fingers in the paddle gaps
  // (x clearance >=2.5; outer fingers widened for paddles x+-68). Carried on 2 M5
  // threaded rods at n39/49 sliding in cheek slots +-8 along s (use 0 first, only
  // + to +4: negative slot does not clear the lip in the model), 2 mm graduations.
  const deflShape = new THREE.Shape(); // (z,y) profile, EVA face first
  deflShape.moveTo(-0.0755, 0.2399);
  deflShape.lineTo(-0.0487, 0.2884);
  deflShape.lineTo(-0.0618, 0.2957);
  deflShape.lineTo(-0.0886, 0.2472);
  deflShape.closePath();
  const evaShape = new THREE.Shape();
  evaShape.moveTo(-0.0755, 0.2399);
  evaShape.lineTo(-0.0487, 0.2884);
  evaShape.lineTo(-0.0504, 0.2894);
  evaShape.lineTo(-0.0772, 0.2409);
  evaShape.closePath();
  [
    [-0.0965, -0.0715], [-0.0515, -0.0415], [-0.0205, -0.0105],
    [0.0105, 0.0205], [0.0415, 0.0515], [0.0715, 0.0965],
  ].forEach(([x1, x2]) => {
    [[deflShape, plaTrussDarkMat], [evaShape, evaBumperMat]].forEach(([shape, mat]) => {
      const geo = trackGeo(new THREE.ExtrudeGeometry(shape as THREE.Shape, { depth: x2 - x1, bevelEnabled: false }));
      geo.rotateY(-Math.PI / 2);
      const finger = new THREE.Mesh(geo, mat as THREE.Material);
      finger.position.set(x2, 0, 0);
      intakeGroup.add(finger);
    });
  });
  // 2 M5 comb rods (n39 s250.6 / n49 s257.1 at slot 0) through finger O5.4 holes
  // into both cheek slots; with the curtain and lip bars they are the top cross members
  [[250.6, 39], [257.1, 49]].forEach(([sMm, nMm]) => {
    const rod = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.237, 10)).rotateZ(Math.PI / 2),
      steelShaftMat
    );
    rod.position.copy(snPos(sMm, nMm));
    intakeGroup.add(rod);
    [-1, 1].forEach((sgn) => {
      const slot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.002, 0.008, 0.024)), plaAccentMat);
      slot.position.copy(snPos(sMm, nMm, sgn * 0.1155)); // +-8 slot plate outside the cheek
      slot.rotation.x = convAngle;
      intakeGroup.add(slot);
    });
  });

  // CATCHING CHUTE 19/12: PET 2 mm, 14 deg from lip y234.2 z-32.3 to z+12 y223.1,
  // 45.6 long, bore x+-98, 40 mm side walls, silicone curtain at the end
  // (10 mm strips, y260 -> y225) to brake the ping-pong ball before the hopper.
  // Without the curtain the model ball lands z+64.5 and will bounce hard for real.
  const catchChute = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.196, 0.002, 0.0456)), petSheetMat);
  catchChute.position.set(0, 0.2286, -0.0102);
  catchChute.rotation.x = THREE.MathUtils.degToRad(14);
  intakeGroup.add(catchChute);
  [-0.0995, 0.0995].forEach((wx) => {
    const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.04, 0.0456)), petSheetMat);
    wall.position.set(wx, 0.2486, -0.0102);
    wall.rotation.x = THREE.MathUtils.degToRad(14);
    intakeGroup.add(wall);
  });
  const curtainBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.004, 0.004)), plaTrussDarkMat);
  curtainBar.position.set(0, 0.262, 0.012);
  intakeGroup.add(curtainBar);
  for (let i = 0; i < 16; i++) {
    const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.01, 0.035, 0.001)), siliconeLipMat);
    strip.position.set(-0.09 + i * 0.012, 0.2425, 0.012); // y225..260
    intakeGroup.add(strip);
  }

  // Catching-chute wall arms x+-(101..111.5) y238..246 z-28..-20, screwed to the cheeks
  [-1, 1].forEach((sgn) => {
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.0105, 0.008, 0.008)), plaTrussDarkMat);
    arm.position.set(sgn * 0.10625, 0.242, -0.024);
    intakeGroup.add(arm);
  });

  // M3 NO LONGER COAXIAL (19/12): the old coaxial TT sat on the column brace and
  // its real output offset is unmeasured. Output now at s165 n-30 (y171.6 z-84.0),
  // belt plane x-118.5, slotted cradle outboard of the left cheek x-124..-114.5
  // (+-6 along s), body along s, removable to the left without splitting the cheeks.
  // PU O4 M3 r10 -> high shaft r12 (centres 64.4, loop ~198): M3 must turn 208 rpm
  // for 0.20 m/s - if the real TT differs, change pulleys r8/r14, not coordinates.
  // Body below is a PLACEHOLDER: TT size/output/speed/torque still unmeasured, the
  // printed cradle must be a slotted cradle + TT coupon, not a hard pocket.
  const m3Out = snPos(165, -30, -0.1185);
  const m3Body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.014, 0.022, 0.07)), plaAccentMat);
  m3Body.position.copy(snPos(138, -30, -0.117));
  m3Body.rotation.x = convAngle;
  const m3Cradle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.03, 0.082)), plaTrussDarkMat);
  m3Cradle.position.copy(snPos(142, -30, -0.1125)); // slotted plate tying cradle to the left cheek
  m3Cradle.rotation.x = convAngle;
  const m3Shaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.016, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  m3Shaft.position.copy(m3Out);
  intakeGroup.add(m3Body, m3Cradle, m3Shaft);
  drivePulley(-0.1185, m3Out.y, m3Out.z, 0.01);
  drivePulley(-0.1185, highPos.y, highPos.z, 0.012);
  addTangentBeltPair(
    intakeGroup, trackGeo, darkAnodizedMat, -0.1185,
    m3Out.y, m3Out.z, 0.01, highPos.y, highPos.z, 0.012
  );

  registerGroup(intakeGroup, 'intake', 4, new THREE.Vector3(0, 0.06, 0.17));

  // =====================================================================
  // STEP 5: G02 / G03 MONOLITHIC PLA TRUSS SIDE FRAMES (with Wheel-Well Arch!)
  // =====================================================================
  const sideFramesGroup = new THREE.Group();
  root.add(sideFramesGroup);

  const k01TrussShape = new THREE.Shape();
  k01TrussShape.moveTo(-0.1325, 0.012);
  // Wheel-well arch cutout around Ø65 wheel (z = -0.078..-0.007, y = 0.012..0.071)
  k01TrussShape.lineTo(-0.078, 0.012);
  k01TrussShape.lineTo(-0.078, 0.056);
  k01TrussShape.absarc(-0.0425, 0.034, 0.040, Math.PI * 0.85, Math.PI * 0.15, true);
  k01TrussShape.lineTo(-0.007, 0.012);
  k01TrussShape.lineTo(0.1325, 0.012);
  k01TrussShape.lineTo(0.1325, 0.138);
  k01TrussShape.lineTo(0.1045, 0.19);
  k01TrussShape.lineTo(-0.1325, 0.19);
  k01TrussShape.closePath();

  const addTrussCutout = (z1: number, z2: number, y1: number, y2: number) => {
    const h = new THREE.Path();
    h.moveTo(z1, y1);
    h.lineTo(z2, y1);
    h.lineTo(z2, y2);
    h.lineTo(z1, y2);
    h.closePath();
    k01TrussShape.holes.push(h);
  };
  addTrussCutout(0.056, 0.108, 0.032, 0.146);
  addTrussCutout(0.002, 0.044, 0.032, 0.156);
  addTrussCutout(-0.068, -0.018, 0.082, 0.166);
  addTrussCutout(-0.118, -0.082, 0.048, 0.166);

  const g02Geo = trackGeo(
    new THREE.ExtrudeGeometry(k01TrussShape, { depth: 0.0035, bevelEnabled: false })
  );
  g02Geo.rotateY(-Math.PI / 2);

  const g02Left = new THREE.Mesh(g02Geo, plaTrussLightMat);
  g02Left.position.set(0.1375, 0, 0);
  const g03Right = new THREE.Mesh(g02Geo, plaTrussLightMat);
  g03Right.position.set(-0.134, 0, 0);
  sideFramesGroup.add(g02Left, g03Right);

  const trussRibGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.008, 0.088));
  [-0.133, 0.133].forEach((sx) => {
    const r1 = new THREE.Mesh(trussRibGeo, plaTrussDarkMat);
    r1.position.set(sx, 0.095, 0.02);
    r1.rotation.x = 0.88;
    const r2 = new THREE.Mesh(trussRibGeo, plaTrussDarkMat);
    r2.position.set(sx, 0.125, -0.042);
    r2.rotation.x = -0.62;
    sideFramesGroup.add(r1, r2);
  });

  const sightGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.004, 0.028));
  const flagSight = new THREE.Mesh(sightGeo, redSwitchMat);
  flagSight.position.set(-0.125, 0.192, 0.112);
  const centerSight = new THREE.Mesh(sightGeo, redSwitchMat);
  centerSight.position.set(0.06, 0.19, 0.112); // off the ball throat (was x0 in the throat)
  const upperRearAluBar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0045, 0.0045, 0.272, 12)).rotateZ(Math.PI / 2),
    aluFrameMat
  );
  upperRearAluBar.position.set(0, 0.172, -0.118); // clear of the z-128 winch cable plane
  sideFramesGroup.add(flagSight, centerSight, upperRearAluBar);

  registerGroup(sideFramesGroup, 'chassis', 5, new THREE.Vector3(0.16, 0.04, 0));

  // =====================================================================
  // STEP 6: 2× TELESCOPING ALU COLUMNS (15×15 LOWER + 12×12 UPPER, Ø5 PIN) + BRACES
  // =====================================================================
  const columnsGroup = new THREE.Group();
  root.add(columnsGroup);

  const lowerColGeo = trackGeo(new THREE.BoxGeometry(0.015, 0.34, 0.015));
  const upperColGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.32, 0.012));
  const colFootGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.055, 0.026));
  const colPinGeo = trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.024, 10)).rotateZ(Math.PI / 2);

  [-0.125, 0.125].forEach((cx) => {
    const foot = new THREE.Mesh(colFootGeo, plaTrussDarkMat);
    foot.position.set(cx, 0.042, -0.1155);
    const lowerC = new THREE.Mesh(lowerColGeo, aluFrameMat);
    lowerC.position.set(cx, 0.185, -0.1155);
    const upperC = new THREE.Mesh(upperColGeo, aluFrameMat);
    upperC.position.set(cx, 0.38, -0.1155); // 135 mm overlap (>=120 mm)
    const lockPin1 = new THREE.Mesh(colPinGeo, steelShaftMat);
    lockPin1.position.set(cx, 0.25, -0.1155);
    const lockPin2 = new THREE.Mesh(colPinGeo, steelShaftMat);
    lockPin2.position.set(cx, 0.33, -0.1155);

    const braceStart = new THREE.Vector3(cx, 0.47, -0.1155);
    const braceEnd = new THREE.Vector3(Math.sign(cx) * 0.132, 0.07, 0.0205); // foot ON the side frame (was 7 mm short)
    const braceLen = braceStart.distanceTo(braceEnd);
    const braceMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.004, braceLen, 0.012)),
      aluFrameMat
    );
    braceMesh.position.copy(braceStart).add(braceEnd).multiplyScalar(0.5);
    braceMesh.quaternion.setFromUnitVectors(
      _yAxis,
      braceEnd.clone().sub(braceStart).normalize()
    );
    columnsGroup.add(foot, lowerC, upperC, lockPin1, lockPin2, braceMesh);
    const braceFoot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.008, 0.03, 0.03)), plaTrussDarkMat);
    braceFoot.position.set(Math.sign(cx) * 0.131, 0.07, 0.0205);
    columnsGroup.add(braceFoot);
  });

  const crossbarGeo = trackGeo(new THREE.BoxGeometry(0.264, 0.014, 0.014));
  const topCrossbar = new THREE.Mesh(crossbarGeo, aluFrameMat);
  topCrossbar.position.set(0, 0.5, -0.1155);
  const midCrossbar = new THREE.Mesh(crossbarGeo, aluFrameMat);
  midCrossbar.position.set(0, 0.3, -0.1155);

  // Dual aluminum top boom rails at X ±40 mm with bolt pins (for 5 height holes)
  const railBoomGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.015, 0.14));
  const railBoomL = new THREE.Mesh(railBoomGeo, aluFrameMat);
  railBoomL.position.set(0.04, 0.518, -0.058); // cable y518 clears top crossbar top y507
  const railBoomR = new THREE.Mesh(railBoomGeo, aluFrameMat);
  railBoomR.position.set(-0.04, 0.518, -0.058);
  const topPulleyAxle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.094, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  topPulleyAxle.position.set(0, 0.518, -0.0185);
  const tailPulleyAxle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.094, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  tailPulleyAxle.position.set(0, 0.518, -0.128);

  const comPulleyGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.016, 16)).rotateZ(Math.PI / 2);
  const comPulley = new THREE.Mesh(comPulleyGeo, brassMat);
  comPulley.position.set(0, 0.518, -0.0185);
  const tailPulleyGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 16)).rotateZ(Math.PI / 2);
  const tailPulley = new THREE.Mesh(tailPulleyGeo, brassMat);
  tailPulley.position.set(0, 0.518, -0.128);

  // Boom support posts from the top crossbar + dead-end anchor lug (boom was cantilevered in air)
  [-0.04, 0.04].forEach((bx) => {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.01, 0.024, 0.01)), aluFrameMat);
    post.position.set(bx, 0.509, -0.1155);
    columnsGroup.add(post);
  });
  const deadAnchor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.02, 0.008)), aluFrameMat);
  deadAnchor.position.set(0, 0.512, 0.004);
  columnsGroup.add(deadAnchor);
  columnsGroup.add(
    topCrossbar,
    midCrossbar,
    railBoomL,
    railBoomR,
    topPulleyAxle,
    tailPulleyAxle,
    comPulley,
    tailPulley
  );
  registerGroup(columnsGroup, 'climber', 6, new THREE.Vector3(0, 0.18, -0.12));

  // =====================================================================
  // STEP 7: MONOLITHIC PLA HOPPER FRAME + CLEAR SEAMLESS PET LINER (Z163→189)
  // =====================================================================
  const hopperGroup = new THREE.Group();
  root.add(hopperGroup);

  // Front rim in two pieces: the 96 mm throat (x+-48) is OPEN (was a bar across the ball exit)
  const hopRimGeo = trackGeo(new THREE.BoxGeometry(0.072, 0.006, 0.008));
  const hopFrontRim = new THREE.Group();
  [-0.088, 0.088].forEach((rx) => {
    const rim = new THREE.Mesh(hopRimGeo, plaTrussLightMat);
    rim.position.set(rx, 0.163, 0.108);
    hopFrontRim.add(rim);
  });
  const hopBackRimL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.016, 0.006, 0.134)),
    plaTrussLightMat
  );
  hopBackRimL.position.set(0.122, 0.172, 0.041);
  hopBackRimL.rotation.x = THREE.MathUtils.degToRad(7.2);
  const hopBackRimR = hopBackRimL.clone();
  hopBackRimR.position.set(-0.122, 0.172, 0.041);

  const hopSolidPET = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.23, 0.002, 0.108)), // 19/12 floor z0..+108 (was -23..+108)
    hopperShellMat
  );
  hopSolidPET.position.set(0, 0.1696, 0.054); // y176.7 at z0, 7.2 deg, throat/funnel/divider unchanged
  hopSolidPET.rotation.x = THREE.MathUtils.degToRad(7.2);

  // Solid PET floor z+108..-23 only. The old rear strips (36 mm gaps balls sank 11 mm into)
  // are gone; storage ends at z-22, in front of the cleat sweep (tips z<=-45 at floor level).
  // 19/12: under-floor ribs cut back to z>=+6 (ribs to z-10 sat at n33.5, inside
  // the r36 cleat sweep; new clearance 2.34). Ribs x+-109.5 here, x+-60 below.
  const hopStripGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.014, 0.102));
  const hopStripL = new THREE.Mesh(hopStripGeo, plaTrussDarkMat);
  hopStripL.position.set(0.1095, 0.16, 0.057); // under-floor rib
  hopStripL.rotation.x = THREE.MathUtils.degToRad(7.2);
  const hopStripR = new THREE.Mesh(hopStripGeo, plaTrussDarkMat);
  hopStripR.position.set(-0.1095, 0.16, 0.057);
  hopStripR.rotation.x = THREE.MathUtils.degToRad(7.2);

  // Hopper impact walls 3.0 mm (was 2.0): grown OUTWARD only.
  // Inner faces stay at |X| = 115 mm, so hopper bore / ball path is unchanged.
  // 19/12 side walls raised at the rear to ~y255, tapering to the throat; x+-115..118
  const hopSideShape = new THREE.Shape();
  hopSideShape.moveTo(0, 0.1767);
  hopSideShape.lineTo(0.108, 0.1631);
  hopSideShape.lineTo(0.108, 0.205);
  hopSideShape.lineTo(0.03, 0.232);
  hopSideShape.lineTo(0, 0.255);
  hopSideShape.closePath();
  const hopSideGeo = trackGeo(new THREE.ExtrudeGeometry(hopSideShape, { depth: 0.003, bevelEnabled: false }));
  hopSideGeo.rotateY(-Math.PI / 2); // extrusion -x
  const hopSideL = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideL.position.set(0.118, 0, 0);
  const hopSideR = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideR.position.set(-0.115, 0, 0);

  // No rear lip z-24 any more: the B19 back plate (n+45..+47) is the rear wall;
  // stored ball centres n>=69, paddle tips n+36 cannot strike them.
  const hopRearWall = new THREE.Group();
  // External corner ribs at the 4 hopper corners (outside the ball bore).
  const hopCornerRibGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.06, 0.01));
  [0.12, -0.12].forEach((rx) => {
    [0.1, 0.004].forEach((rz) => {
      const rib = new THREE.Mesh(hopCornerRibGeo, plaTrussDarkMat);
      rib.position.set(rx, rz > 0 ? 0.196 : 0.204, rz);
      hopperGroup.add(rib);
    });
  });
  // Hopper support posts to the side frames (hopper was floating)
  [-0.128, 0.128].forEach((px) => {
    [0.085, -0.005].forEach((pz) => {
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.006, 0.07, 0.012)), plaTrussDarkMat);
      post.position.set(px, 0.135, pz);
      hopperGroup.add(post);
    });
  });

  const ribGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.016, 0.102)); // z+6..+108, see above
  const b16L = new THREE.Mesh(ribGeo, plaTrussDarkMat);
  b16L.position.set(0.06, 0.159, 0.057);
  b16L.rotation.x = THREE.MathUtils.degToRad(7.2);
  const b16R = new THREE.Mesh(ribGeo, plaTrussDarkMat);
  b16R.position.set(-0.06, 0.159, 0.057);
  b16R.rotation.x = THREE.MathUtils.degToRad(7.2);

  // Hopper wall x+-115 screwed straight to the conveyor cheek x+-114.5 over a 0.5
  // shim at (y190, z+4) and (y230, z-2) each side - no two plates rubbing free
  [-1, 1].forEach((sgn) => {
    [[0.19, 0.004], [0.23, -0.002]].forEach(([y, z]) => {
      const tab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.004, 0.016, 0.014)), plaTrussDarkMat);
      tab.position.set(sgn * 0.11475, y, z);
      hopperGroup.add(tab);
    });
  });

  // Asymmetric Funnel 30°/45° PET-lined -> 96 mm throat (±48 mm)
  // Funnel NARROWING TOWARD THE FRONT (was reversed): x+-115 at z+6 -> x+-48 at z+80,
  // 42.2 deg walls, then straight 96 mm throat walls z+80..+110.
  const funnelGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.05, 0.1));
  const b05L = new THREE.Mesh(funnelGeo, petSheetMat);
  b05L.position.set(0.0815, 0.194, 0.043);
  b05L.rotation.y = -THREE.MathUtils.degToRad(42.2);
  const b05R = new THREE.Mesh(funnelGeo, petSheetMat);
  b05R.position.set(-0.0815, 0.194, 0.043);
  b05R.rotation.y = THREE.MathUtils.degToRad(42.2);
  [-0.0495, 0.0495].forEach((tx) => {
    const throat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.003, 0.045, 0.032)), petSheetMat);
    throat.position.set(tx, 0.188, 0.095);
    hopperGroup.add(throat);
  });

  // B18 Rounded-nose PLA Divider (8 mm wide, R4 nose, leaves 44 mm left/right lanes in 96 mm throat)
  const b18Divider = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.008, 0.032, 0.032)),
    plaAccentMat
  );
  b18Divider.position.set(0, 0.182, 0.092); // z+76..+108, two 44 mm lanes
  const b18Nose = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.032, 12)),
    plaAccentMat
  );
  b18Nose.position.set(0, 0.182, 0.076);

  hopperGroup.add(
    hopFrontRim,
    hopBackRimL,
    hopBackRimR,
    hopSolidPET,
    hopStripL,
    hopStripR,
    hopSideL,
    hopSideR,
    hopRearWall,
    b16L,
    b16R,
    b05L,
    b05R,
    b18Divider,
    b18Nose
  );

  // CAD Preview Hopper Ball Slots (hidden in Arena mode where live physics spheres occupy the hopper!)
  const hopperBallSlots: THREE.Mesh[] = [];
  const slotBallGeo = trackGeo(new THREE.SphereGeometry(0.02, 14, 10)); // true O40 (was O39)
  // Checked pairwise >=40 mm and inside funnel/throat: 9 in one layer + 10th nested on top
  // (10 flat do NOT fit this floor; do not claim 10 flat). Third value = extra height.
  const slotCoords: Array<[number, number, number]> = [
    [0.026, 0.089, 0], [-0.026, 0.089, 0],
    [0.041, 0.051, 0], [0, 0.051, 0], [-0.041, 0.051, 0],
    [0.0615, 0.016, 0], [0.0205, 0.016, 0], [-0.0205, 0.016, 0], [-0.0615, 0.016, 0],
    [0, 0.034, 0.035], // 19/12 9+1, nearest pair 40.8; promise 8 in matches until tested
  ];
  for (let i = 0; i < 10; i++) {
    const bMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.25, metalness: 0.05 })
    );
    const bMesh = new THREE.Mesh(slotBallGeo, bMat);
    const [sx, sz, lift] = slotCoords[i];
    const floorY = 0.163 + (0.1085 - sz) * Math.tan(THREE.MathUtils.degToRad(7.2));
    bMesh.position.set(sx, floorY + 0.021 + lift, sz);
    bMesh.visible = false;
    hopperGroup.add(bMesh);
    hopperBallSlots.push(bMesh);
  }

  const transitBallMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const tMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.22, metalness: 0.05 })
    );
    const tm = new THREE.Mesh(slotBallGeo, tMat);
    tm.visible = false;
    root.add(tm);
    transitBallMeshes.push(tm);
  }

  registerGroup(hopperGroup, 'hopper', 7, new THREE.Vector3(0, 0.16, 0.05));

  // =====================================================================
  // STEP 8: MONOLITHIC CHUTE 180 (S1/S3), FLAG ARM (S4/S2) & HOOK (S5)
  // =====================================================================
  const mechanismsGroup = new THREE.Group();
  root.add(mechanismsGroup);

  // S1 Bracket + MG996R + Ø5 shaft + 625 bearings + 1.25:1 GT2 tangent belt
  const b09Geo = trackGeo(new THREE.BoxGeometry(0.005, 0.068, 0.044));
  const b09L = new THREE.Mesh(b09Geo, plaTrussDarkMat);
  b09L.position.set(0.056, 0.174, 0.104);
  const b09R = new THREE.Mesh(b09Geo, plaTrussDarkMat);
  b09R.position.set(-0.056, 0.174, 0.104);
  const b09CrossL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.08, 0.008, 0.012)),
    plaTrussDarkMat
  );
  b09CrossL.position.set(0.094, 0.174, 0.104);
  const b09CrossR = b09CrossL.clone();
  b09CrossR.position.set(-0.094, 0.174, 0.104);

  const s1Shaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.156, 12)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  s1Shaft.position.set(0, 0.16, 0.1105);
  const s1BrL = new THREE.Mesh(bearingGeo, steelShaftMat);
  s1BrL.position.set(0.056, 0.16, 0.1105);
  const s1BrR = new THREE.Mesh(bearingGeo, steelShaftMat);
  s1BrR.position.set(-0.056, 0.16, 0.1105);
  const s1PulleyShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  s1PulleyShaft.position.set(0.072, 0.16, 0.1105);
  const s1PulleyServo = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0125, 0.0125, 0.01, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  s1PulleyServo.position.set(0.072, 0.145, 0.078);

  const s1ServoAsm = buildMg996rPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo996BlackMat,
    aluFrameMat,
    brassMat
  );
  s1ServoAsm.position.set(0.0995, 0.145, 0.078); // horn at x99.5-27.5=72 = servo pulley plane (was 5+ mm gap)
  s1ServoAsm.rotation.z = Math.PI / 2;
  addTangentBeltPair(
    mechanismsGroup,
    trackGeo,
    darkAnodizedMat,
    0.072,
    0.16,
    0.1105,
    0.0095,
    0.145,
    0.078,
    0.012
  );

  mechanismsGroup.add(
    b09L,
    b09R,
    b09CrossL,
    b09CrossR,
    s1Shaft,
    s1BrL,
    s1BrR,
    s1PulleyShaft,
    s1PulleyServo,
    s1ServoAsm
  );

  // Chute 180 mm (Monolithic PLA outer truss + Smooth PET Liner + PET Top Ceiling + 48 mm Pocket + S3 Gate)
  const chutePivot = new THREE.Group();
  chutePivot.position.set(0, 0.16, 0.1105);
  mechanismsGroup.add(chutePivot);

  const chuteFloorPET = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.096, 0.002, 0.184)),
    hopperShellMat
  );
  chuteFloorPET.position.set(0, -0.001, 0.088);
  const chutePlaFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.104, 0.004, 0.182)),
    plaTrussLightMat
  );
  chutePlaFrame.position.set(0, -0.0045, 0.088);

  const chuteWallGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.036, 0.184));
  const chuteWallL = new THREE.Mesh(chuteWallGeo, plaTrussLightMat);
  chuteWallL.position.set(0.0505, 0.016, 0.088);
  const chuteWallR = new THREE.Mesh(chuteWallGeo, plaTrussLightMat);
  chuteWallR.position.set(-0.0505, 0.016, 0.088);
  const chuteInnerPetL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0015, 0.032, 0.182)),
    petSheetMat
  );
  chuteInnerPetL.position.set(0.048, 0.015, 0.088);
  const chuteInnerPetR = chuteInnerPetL.clone();
  chuteInnerPetR.position.set(-0.048, 0.015, 0.088);

  // Clear PET top ceiling strip (45 mm above floor, s = 0..134 mm so fast R1/Fire balls stay inside chute)
  const chuteTopPet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.096, 0.0015, 0.102)),
    petSheetMat
  );
  chuteTopPet.position.set(0, 0.045, 0.121); // s70..172: root open so stowing does not sweep hopper balls
  [-0.05, 0.05].forEach((tx) => {
    [0.08, 0.12, 0.165].forEach((tz) => {
      const tab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.004, 0.014, 0.008)), plaTrussDarkMat);
      tab.position.set(tx, 0.039, tz); // ceiling tabs down to the chute walls (was floating 10.25 mm)
      chutePivot.add(tab);
    });
  });

  const gaugeGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.006, 0.024));
  const gaugeL = new THREE.Mesh(gaugeGeo, redSwitchMat);
  gaugeL.position.set(0.053, 0.028, 0.162);
  const gaugeR = new THREE.Mesh(gaugeGeo, redSwitchMat);
  gaugeR.position.set(-0.053, 0.028, 0.162);

  const b17Skirt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.098, 0.013, 0.003)),
    siliconeLipMat
  );
  b17Skirt.position.set(0, -0.0065, 0.178);

  // Detachable S3 Gate Assembly at mouth (s = 160 mm, axis 52 mm above floor, flips 90°)
  const dischargeGatePivot = new THREE.Group();
  dischargeGatePivot.position.set(0, 0.048, 0.132); // gate 48 mm behind mouth s180 = true 48 mm pocket (was 20)
  const gateUpper = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.092, 0.042, 0.003)),
    redSwitchMat
  );
  gateUpper.position.set(0, -0.021, 0); // open 90 deg reaches s180, not past the mouth
  const gateShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0018, 0.0018, 0.112, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  const gateLever = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.004, 0.012, 0.014)),
    brassMat
  );
  gateLever.position.set(-0.054, 0.004, -0.005);
  const toothGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.008, 0.003));
  [-0.032, 0, 0.032].forEach((tx) => {
    const tooth = new THREE.Mesh(toothGeo, siliconeLipMat);
    tooth.position.set(tx, -0.044, 0);
    dischargeGatePivot.add(tooth);
  });
  dischargeGatePivot.add(gateUpper, gateShaft, gateLever);

  const s3ServoAsm = buildMg90sPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo9gBlueMat,
    brassMat,
    steelShaftMat
  );
  s3ServoAsm.position.set(-0.064, 0.04, 0.112);
  s3ServoAsm.rotation.z = -Math.PI / 2;
  const s3Pushrod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0012, 0.0012, 0.024, 8)).rotateX(Math.PI / 2),
    steelShaftMat
  );
  s3Pushrod.position.set(-0.056, 0.05, 0.122);
  // Gate shaft ears + S3 shelf (gate/S3 were floating)
  [-0.054, 0.054].forEach((ex) => {
    const ear = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.004, 0.052, 0.01)), plaTrussDarkMat);
    ear.position.set(ex, 0.024, 0.132);
    chutePivot.add(ear);
  });
  const s3Shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.003, 0.04)), plaTrussDarkMat);
  s3Shelf.position.set(-0.064, 0.012, 0.112);
  chutePivot.add(s3Shelf);

  chutePivot.add(
    chuteFloorPET,
    chutePlaFrame,
    chuteWallL,
    chuteWallR,
    chuteInnerPetL,
    chuteInnerPetR,
    chuteTopPet,
    gaugeL,
    gaugeR,
    b17Skirt,
    dischargeGatePivot,
    s3ServoAsm,
    s3Pushrod
  );

  // Right-Side Aluminum Flag Arm (X=-130, Y65 Z375, L=282 -> 494.5/500 mm)
  const flagColumn = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.012, 0.364, 0.012)),
    aluFrameMat
  );
  flagColumn.position.set(-0.126, 0.203, 0.0675);
  const flagColFoot = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.018, 0.036, 0.028)),
    plaTrussDarkMat
  );
  flagColFoot.position.set(-0.126, 0.038, 0.0675);
  const s4ServoAsm = buildMg996rPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo996BlackMat,
    aluFrameMat,
    brassMat
  );
  s4ServoAsm.position.set(-0.0925, 0.3032, 0.0675); // body x-109..-77, inside frame (was x-147.5)
  s4ServoAsm.rotation.z = Math.PI / 2; // horn toward -x: horn x=-92.5-27.5=-120 = pulley plane (was 32 mm gap)
  const s4LowerPulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.012, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  s4LowerPulley.position.set(-0.12, 0.3032, 0.0675);
  const gt2PulleyFlag = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 18)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  gt2PulleyFlag.position.set(-0.12, 0.375, 0.0675);
  const s4Shaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.036, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  s4Shaft.position.set(-0.112, 0.375, 0.0675); // x-130..-94, inside +-137.5 (was to x-151)
  addTangentBeltPair(
    mechanismsGroup,
    trackGeo,
    darkAnodizedMat,
    -0.12,
    0.3032,
    0.0675,
    0.0095,
    0.375,
    0.0675,
    0.0175
  );

  // Mandatory S4 Balance Spring anchored cleanly to flagColumn
  // Balance spring as a live segment (anchor on column -> arm), stretched in updateKinematics
  const s4Spring = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0055, 0.0055, 1, 12)),
    steelShaftMat
  );
  const s4ShaftBracket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.008, 0.014)), plaTrussDarkMat);
  s4ShaftBracket.position.set(-0.119, 0.375, 0.052); // offset fork from column to shaft, clear of boom swing
  const s4HardStop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.01, 0.014, 0.014)), redSwitchMat);
  s4HardStop.position.set(-0.112, 0.352, 0.095); // down-stop: arm cannot go below the 10.2 deg plant pose
  mechanismsGroup.add(s4ShaftBracket, s4HardStop);
  mechanismsGroup.add(
    flagColumn,
    flagColFoot,
    s4ServoAsm,
    s4LowerPulley,
    gt2PulleyFlag,
    s4Shaft,
    s4Spring
  );

  const flagArmPivot = new THREE.Group();
  flagArmPivot.position.set(-0.112, 0.375, 0.0675);
  mechanismsGroup.add(flagArmPivot);

  const boomBarGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.022, 0.278)); // arm 274 to clamp (was 282)
  const boomBarL = new THREE.Mesh(boomBarGeo, aluFrameMat);
  boomBarL.position.set(0.01, 0, 0.135);
  const boomBarR = new THREE.Mesh(boomBarGeo, aluFrameMat);
  boomBarR.position.set(-0.01, 0, 0.135);
  flagArmPivot.add(boomBarL, boomBarR);

  const flagClampPivot = new THREE.Group();
  flagClampPivot.position.set(0, 0, 0.274); // plant 10.2 deg: 486.7 mm; +5 deg flag sway 490.3/500 (was 494.5, sway broke it)
  flagArmPivot.add(flagClampPivot);

  const s2ServoAsm = buildMg90sPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo9gBlueMat,
    brassMat,
    steelShaftMat
  );
  s2ServoAsm.position.set(0.026, -0.006, -0.022); // beside the flag pole (pole x0 was through the servo body)
  const s2LinkRod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0012, 0.0012, 0.022, 8)),
    steelShaftMat
  );
  s2LinkRod.position.set(0.014, -0.012, -0.01);
  flagClampPivot.add(s2ServoAsm, s2LinkRod);

  const clampJawGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.018, 0.024));
  const flagClampL = new THREE.Mesh(clampJawGeo, plaAccentMat);
  flagClampL.position.set(0.008, -0.006, 0); // inner faces x+-5 grip the O10 pole
  const flagClampR = new THREE.Mesh(clampJawGeo, plaAccentMat);
  flagClampR.position.set(-0.008, -0.006, 0);
  flagClampPivot.add(flagClampL, flagClampR);

  const carriedFlagGroup = new THREE.Group();
  carriedFlagGroup.position.set(0, -0.036, 0);
  const conePts = [
    new THREE.Vector2(0, -0.042),
    new THREE.Vector2(0.011, -0.042),
    new THREE.Vector2(0.017, -0.024),
    new THREE.Vector2(0.017, 0.0),
    new THREE.Vector2(0.005, 0.004),
    new THREE.Vector2(0.005, 0.19),
    new THREE.Vector2(0, 0.19),
  ];
  const flagConeMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(conePts, 20)),
    brassMat
  );
  const pennantMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.003, 0.095, 0.145)),
    redSwitchMat
  );
  pennantMesh.position.set(0, 0.14, -0.075);
  carriedFlagGroup.add(flagConeMesh, pennantMesh);
  flagClampPivot.add(carriedFlagGroup);

  // S5 Two-Cheek Hook Arm + PLA Mount Bracket anchored to topCrossbar + Tangent Belt
  const s5MountBracket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.024, 0.088, 0.026)),
    plaTrussDarkMat
  );
  s5MountBracket.position.set(0.046, 0.46, -0.111); // ties S5 servo directly to topCrossbar!
  const s5ServoAsm = buildMg996rPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo996BlackMat,
    aluFrameMat,
    brassMat
  );
  s5ServoAsm.position.set(0.0575, 0.42, -0.1025); // horn x57.5-27.5=30 = pulley plane
  s5ServoAsm.rotation.z = Math.PI / 2;
  const s5LowerPulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 14)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  s5LowerPulley.position.set(0.03, 0.42, -0.1025);
  const s5Pulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  s5Pulley.position.set(0.03, 0.465, -0.1025);
  addTangentBeltPair(
    mechanismsGroup,
    trackGeo,
    darkAnodizedMat,
    0.03,
    0.42,
    -0.1025,
    0.0085,
    0.465,
    -0.1025,
    0.0155
  );
  const s5Shaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.072, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  s5Shaft.position.set(0, 0.465, -0.1025);
  mechanismsGroup.add(s5MountBracket, s5ServoAsm, s5LowerPulley, s5Pulley, s5Shaft);
  [-0.034, 0.034].forEach((ex) => {
    const ear = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.004, 0.072, 0.012)), plaTrussDarkMat);
    ear.position.set(ex, 0.49, -0.108); // S5 shaft ears up to the boom/crossbar line
    mechanismsGroup.add(ear);
    const br = new THREE.Mesh(bearingGeo, steelShaftMat);
    br.position.set(ex, 0.465, -0.1025);
    mechanismsGroup.add(br);
  });

  const hookArmPivot = new THREE.Group();
  hookArmPivot.position.set(0, 0.465, -0.1025);
  mechanismsGroup.add(hookArmPivot);

  const s5CheekGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.016, 0.235));
  const s5CheekL = new THREE.Mesh(s5CheekGeo, aluFrameMat);
  s5CheekL.position.set(0.023, 0, 0.1175);
  const s5CheekR = new THREE.Mesh(s5CheekGeo, aluFrameMat);
  s5CheekR.position.set(-0.023, 0, 0.1175);
  const s5RootBridge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.046, 0.014, 0.014)),
    aluFrameMat
  );
  s5RootBridge.position.set(0, 0, 0.022);
  const s5ForkL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.012, 0.026)),
    plaAccentMat
  );
  s5ForkL.position.set(0.023, 0, 0.235);
  const s5ForkR = s5ForkL.clone();
  s5ForkR.position.set(-0.023, 0, 0.235);
  hookArmPivot.add(s5CheekL, s5CheekR, s5RootBridge, s5ForkL, s5ForkR);

  // Detachable Saddle Hook (2x Ø30 rollers @ 70 mm, Ø32 moving pulley)
  const saddleHookGroup = new THREE.Group();
  const saddleSideGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.072, 0.104));
  const sSideL = new THREE.Mesh(saddleSideGeo, aluFrameMat);
  sSideL.position.set(0.019, 0, 0);
  const sSideR = new THREE.Mesh(saddleSideGeo, aluFrameMat);
  sSideR.position.set(-0.019, 0, 0);
  const hRollerGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.032, 16)).rotateZ(Math.PI / 2);
  const hRoller1 = new THREE.Mesh(hRollerGeo, brassMat);
  hRoller1.position.set(0, 0.024, 0.035);
  const hRoller2 = new THREE.Mesh(hRollerGeo, brassMat);
  hRoller2.position.set(0, 0.024, -0.035);
  const latchMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.008, 0.024)),
    redSwitchMat
  );
  latchMesh.position.set(0, -0.014, 0);
  const movingPulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  movingPulley.position.set(0, -0.044, 0);
  saddleHookGroup.add(sSideL, sSideR, hRoller1, hRoller2, latchMesh, movingPulley);
  mechanismsGroup.add(saddleHookGroup);

  const cableGeo = trackGeo(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 8));
  const winchCableRear = new THREE.Mesh(cableGeo, cableMat);
  const winchCableTop = new THREE.Mesh(cableGeo, cableMat);
  const winchCableDrop1 = new THREE.Mesh(cableGeo, cableMat);
  const winchCableDrop2 = new THREE.Mesh(cableGeo, cableMat);
  const winchCableGuide = new THREE.Mesh(cableGeo, cableMat);
  mechanismsGroup.add(winchCableRear, winchCableTop, winchCableDrop1, winchCableDrop2, winchCableGuide);

  registerGroup(mechanismsGroup, 'flagArm', 8, new THREE.Vector3(-0.14, 0.08, 0.14));

  // =====================================================================
  // STEP 9: P05 REAR BAR + HIDDEN VENTED ELECTRONICS BAY (E01 / E02) + WIRE LOOMS
  // =====================================================================
  const electronicsGroup = new THREE.Group();
  root.add(electronicsGroup);

  const p05BarL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.118, 0.022, 0.006)),
    plaAccentMat
  );
  p05BarL.position.set(0.075, 0.128, -0.1295);
  const p05BarR = p05BarL.clone();
  p05BarR.position.set(-0.075, 0.128, -0.1295);
  electronicsGroup.add(p05BarL, p05BarR);

  // E01 Vented PLA Housing (3 mm bottom, vented side ribs, top snap cover 2.0 mm — PLA minimum 2.0 mm, open rear!)
  const e01Bottom = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.184, 0.003, 0.046)),
    plaTrussDarkMat
  );
  e01Bottom.position.set(0, 0.071, -0.093); // box 184x46, z-116..-70
  const e01WallPostGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.036, 0.011));
  [-0.091, 0.091].forEach((wx) => {
    [-0.11, -0.093, -0.076].forEach((wz) => {
      // 3 pillars per side leaving open cooling vents between them!
      const post = new THREE.Mesh(e01WallPostGeo, plaTrussDarkMat);
      post.position.set(wx, 0.089, wz);
      electronicsGroup.add(post);
    });
  });
  const e01TopLid = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.184, 0.002, 0.046)),
    plaTrussDarkMat
  );
  e01TopLid.position.set(0, 0.108, -0.093); // cleat-return tips are y>=112 at z-70
  // Box legs to chassis + in-box wire channel (box was floating, no wire route)
  [-0.085, 0.085].forEach((lx) => {
    [-0.11, -0.076].forEach((lz) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.006, 0.055, 0.006)), plaTrussDarkMat);
      leg.position.set(lx, 0.043, lz);
      electronicsGroup.add(leg);
    });
  });
  const wireChannel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.006, 0.008)), wireBlueMat);
  wireChannel.position.set(0, 0.078, -0.073);
  electronicsGroup.add(wireChannel);
  // Wire looms moved 19/12 off x+-108 (they hit the new belts/shoes x108.5):
  // left x-119 y86, right LOW x+119 y50 under the crossed roller belt, clipped to
  // the side frames
  const wireLoomGeo = trackGeo(new THREE.CylinderGeometry(0.0035, 0.0035, 0.08, 8)).rotateX(Math.PI / 2);
  [[-0.119, 0.086], [0.119, 0.05]].forEach(([lx, ly]) => {
    const loom = new THREE.Mesh(wireLoomGeo, wireBlueMat);
    loom.position.set(lx, ly, -0.06);
    electronicsGroup.add(loom);
  });
  electronicsGroup.add(e01Bottom, e01TopLid);

  const electronicsDrawerGroup = new THREE.Group();
  electronicsGroup.add(electronicsDrawerGroup);

  // Drawer floor in two halves with a 16 mm centre slot: it slides out PAST the z-128 winch
  // cable at x0 instead of through it. Boards also keep clear of x+-8.
  const e02Floor = new THREE.Group();
  [-0.0475, 0.0475].forEach((fx) => {
    const half = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.079, 0.003, 0.044)), plaTrussLightMat);
    half.position.set(fx, 0.075, -0.093);
    e02Floor.add(half);
  });
  const divGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.024, 0.04));
  const divL = new THREE.Mesh(divGeo, plaAccentMat);
  divL.position.set(0.052, 0.088, -0.093);
  const divR = new THREE.Mesh(divGeo, plaAccentMat);
  divR.position.set(-0.01, 0.088, -0.093);

  const pcbBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.07, 0.004, 0.036)), // placeholder size, real board NOT measured
    pcbMat
  );
  pcbBoard.position.set(-0.047, 0.082, -0.093);
  const ubecModule = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.026, 0.014, 0.034)),
    ubecMat
  );
  ubecModule.position.set(0.03, 0.084, -0.093);
  const ps2Module = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.028, 0.012, 0.036)),
    ps2RxMat
  );
  ps2Module.position.set(0.07, 0.084, -0.093);
  const ps2Ant = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.001, 0.001, 0.036, 8)).rotateZ(Math.PI / 2),
    cableMat
  );
  ps2Ant.position.set(0.07, 0.094, -0.11); // horizontal under the lid (was through the lid into P05)

  const e02Handle = new THREE.Group();
  [-0.0475, 0.0475].forEach((hx) => {
    const half = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.079, 0.024, 0.004)), plaTrussDarkMat);
    half.position.set(hx, 0.088, -0.117);
    e02Handle.add(half);
  });
  const switchRocker = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.014, 0.008)),
    redSwitchMat
  );
  switchRocker.position.set(0.1, 0.088, -0.117); // on the fixed box side, not the sliding tray

  electronicsDrawerGroup.add(
    e02Floor,
    divL,
    divR,
    pcbBoard,
    ubecModule,
    ps2Module,
    ps2Ant,
    e02Handle
  );
  electronicsGroup.add(switchRocker);

  registerGroup(electronicsGroup, 'power', 9, new THREE.Vector3(0, 0.02, -0.18));

  // =====================================================================
  // STEP 10: E03 CENTERED LOW SLIDING 2×18650 BATTERY TRAY (X0, Y128–154, Z16–38)
  // Positioned dead-center between Y105 ball zone and Y175 Ø10 cross-tube!
  // =====================================================================
  const batteryGroup = new THREE.Group();
  root.add(batteryGroup);

  const slideRailGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.012, 0.056)); // above mid beam top y24
  const batRailL = new THREE.Mesh(slideRailGeo, plaTrussDarkMat);
  batRailL.position.set(0.044, 0.028, -0.0425);
  const batRailR = new THREE.Mesh(slideRailGeo, plaTrussDarkMat);
  batRailR.position.set(-0.044, 0.028, -0.0425);
  const batRailCross = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.092, 0.004, 0.028)),
    plaTrussDarkMat
  );
  batRailCross.position.set(0, 0.025, -0.0425);
  batteryGroup.add(batRailL, batRailR, batRailCross);

  const batterySlideGroup = new THREE.Group();
  batteryGroup.add(batterySlideGroup);

  const batTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.082, 0.008, 0.038)),
    plaAccentMat
  );
  batTray.position.set(0, 0.028, 0); // lowered 2 mm 19/12: cells top y44, return cleat tips y>=48.1 there (~4 mm; was -0.3 mm graze)
  const batStrap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.012, 0.003, 0.04)), plaTrussDarkMat);
  batStrap.position.set(0, 0.044, 0);
  const batDoor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.082, 0.02, 0.003)), plaTrussDarkMat);
  batDoor.position.set(0, 0.034, 0.02); // front door; TT cassettes block sideways removal — lift cells up/out, not slide
  batterySlideGroup.add(batStrap, batDoor);

  const cellGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.065, 16)).rotateZ(Math.PI / 2);
  const cell1 = new THREE.Mesh(cellGeo, batteryMat);
  cell1.position.set(0, 0.035, -0.0095);
  const cell2 = new THREE.Mesh(cellGeo, batteryMat);
  cell2.position.set(0, 0.035, 0.0095);
  const lockPin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.022, 10)),
    redSwitchMat
  );
  lockPin.position.set(0.036, 0.04, -0.018);
  const xt60Plug = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.008, 0.014)),
    plaAccentMat
  );
  xt60Plug.position.set(-0.036, 0.037, -0.018);

  batterySlideGroup.add(batTray, cell1, cell2, lockPin, xt60Plug);
  registerGroup(batteryGroup, 'power', 10, new THREE.Vector3(0, -0.04, -0.22));

  // =====================================================================
  // COMPETITION RULE BOUNDING CAGE (300 x 300 x 850 mm + 500 mm EXT)
  // =====================================================================
  const ruleCageGroup = new THREE.Group();
  root.add(ruleCageGroup);

  const cageMat = trackMat(
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
  );
  const startCage = new THREE.LineSegments(
    trackGeo(new THREE.EdgesGeometry(trackGeo(new THREE.BoxGeometry(0.3, 0.85, 0.3)))),
    cageMat
  );
  startCage.position.set(0, 0.425, 0);
  ruleCageGroup.add(startCage);

  const extMat = trackMat(
    new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 })
  );
  const extCage = new THREE.LineSegments(
    trackGeo(new THREE.EdgesGeometry(trackGeo(new THREE.BoxGeometry(0.3, 0.55, 0.5)))),
    extMat
  );
  extCage.position.set(0, 0.275, 0.1175);
  ruleCageGroup.add(extCage);
  ruleCageGroup.visible = false;

  // =====================================================================
  // KINEMATICS & 10-STEP ASSEMBLY UPDATE (ZERO-GC)
  // =====================================================================
  let curChuteAngle = THREE.MathUtils.degToRad(S1_CHUTE_ANGLES_DEG[0]);
  let curGate = 0;
  let curFlagAngle = THREE.MathUtils.degToRad(S4_FLAG_ANGLES_DEG[0]);
  let curClamp = 0;
  let curHookAngle = THREE.MathUtils.degToRad(S5_HOOK_ANGLES_DEG[0]);
  let curExplode = 0;
  let curDrawer = 0;
  let conveyorPhase = 0;

  const convDir = convVec.clone().normalize();
  const convNormal = new THREE.Vector3(0, -convDir.z, convDir.y).normalize();

  const stepGroups = [
    chassisGroup,
    drivetrainGroup,
    winchGroup,
    intakeGroup,
    sideFramesGroup,
    columnsGroup,
    hopperGroup,
    mechanismsGroup,
    electronicsGroup,
    batteryGroup,
  ];

  const updateKinematics = (state: RobotRigState, dt: number) => {
    const safeDt = Math.min(dt, 0.05);

    curExplode = THREE.MathUtils.damp(curExplode, state.explodeFactor, 8, safeDt);
    const activeMaxStep = Math.max(1, Math.min(10, Math.round(state.assemblyStep || 10)));

    for (const grp of stepGroups) {
      const order = grp.userData.assemblyOrder as number;
      const visible = order <= activeMaxStep;
      grp.visible = visible;
      if (!visible) continue;

      const base = grp.userData.basePos as THREE.Vector3;
      const off = grp.userData.explodeOffset as THREE.Vector3;
      const stepLift = activeMaxStep < 10 && order === activeMaxStep ? 0.14 : 0;
      grp.position.set(
        base.x + off.x * (curExplode + stepLift),
        base.y + off.y * (curExplode + stepLift),
        base.z + off.z * (curExplode + stepLift)
      );
    }

    curDrawer = THREE.MathUtils.damp(curDrawer, state.electronicsDrawerOut ? 1 : 0, 10, safeDt);
    electronicsDrawerGroup.position.set(0, 0, -curDrawer * 0.115);

    // Battery slide centre Y_doc 172..180 (old Y128..154 comment/slider were stale)
    const batYmm = 180; // LOCKED centre z-47.5 (front door z-27.5, top y44): 8.7 mm under return paddle tips; no forward slide. state.batterySlideMm ignored
    const batZLocal = 0.1325 - batYmm / 1000;
    batterySlideGroup.position.set(0, 0, batZLocal);

    // Wheels (M1/M2) + O60 roller (124 rpm = 13.0 rad/s, 0.39 m/s surface, crossed belt)
    // & 62 deg cleats 0.200 m/s on pitch r11, 3.12 cleats/s
    leftWheelMesh.rotation.x = state.leftWheelAngle;
    rightWheelMesh.rotation.x = state.rightWheelAngle;
    intakeRoller.rotation.x += state.m3IntakeSpin * safeDt * 13.0;
    lowerPulley.rotation.x += state.m3IntakeSpin * safeDt * 18.2; // 0.200 m/s on pitch r11 (174 rpm)
    upperPulley.rotation.x += state.m3IntakeSpin * safeDt * 18.2; // 0.200 m/s on pitch r11 (174 rpm)
    conveyorPhase = (conveyorPhase + (state.m3IntakeSpin * safeDt * CONVEYOR_SPEED_MPS) / (2 * convLen + 2 * Math.PI * 0.011) + 10) % 1;

    // True loop: top run, semicircle round the high pulley, return, semicircle round the low
    // pulley (cleats used to teleport at the ends, hiding collisions with scoop and battery).
    const loopR = 0.011; // belt pitch r11; cleat tips sweep r36.0, inside the frame
    const loopLen = 2 * convLen + 2 * Math.PI * loopR;
    for (let c = 0; c < conveyorCleats.length; c++) {
      let d = ((conveyorPhase + c / conveyorCleats.length) % 1) * loopLen;
      const cleat = conveyorCleats[c];
      if (d < convLen) {
        cleat.position.copy(lowPos).addScaledVector(convVec, d / convLen).addScaledVector(convNormal, loopR);
        cleat.rotation.x = convAngle;
      } else if ((d -= convLen) < Math.PI * loopR) {
        const phi = d / loopR;
        cleat.position
          .copy(highPos)
          .addScaledVector(convNormal, Math.cos(phi) * loopR)
          .addScaledVector(convDir, Math.sin(phi) * loopR);
        cleat.rotation.x = convAngle - phi;
      } else if ((d -= Math.PI * loopR) < convLen) {
        cleat.position
          .copy(highPos)
          .addScaledVector(convVec, -d / convLen)
          .addScaledVector(convNormal, -loopR);
        cleat.rotation.x = convAngle - Math.PI;
      } else {
        d -= convLen;
        const phi = d / loopR;
        cleat.position
          .copy(lowPos)
          .addScaledVector(convNormal, -Math.cos(phi) * loopR)
          .addScaledVector(convDir, -Math.sin(phi) * loopR);
        cleat.rotation.x = convAngle - Math.PI - phi;
      }
    }

    // CAD Mode preview transit balls
    for (let i = 0; i < transitBallMeshes.length; i++) {
      const bm = transitBallMeshes[i];
      if (i < state.transitBalls.length && hopperGroup.visible) {
        const tb = state.transitBalls[i];
        bm.visible = true;
        (bm.material as THREE.MeshStandardMaterial).color.setHex(
          tb.color === 'orange' ? 0xf97316 : 0x06b6d4
        );
        const p = THREE.MathUtils.clamp(tb.progress, 0, 1);
        if (p < 0.22) {
          const u = p / 0.22;
          bm.position.set(0, THREE.MathUtils.lerp(0.021, 0.045, u), THREE.MathUtils.lerp(0.112, 0.032, u));
        } else if (p < 0.75) {
          const u = (p - 0.22) / 0.53; // up the 62 deg bed to deflector contact s205 (z-57.7 y230.9)
          bm.position.copy(lowPos).addScaledVector(convVec, (u * 205) / 222).addScaledVector(convNormal, 0.021);
        } else if (p < 0.86) {
          const u = (p - 0.75) / 0.11; // paddle pushes ball up EVA comb to z-34.7 y259.9
          bm.position.set(0, THREE.MathUtils.lerp(0.2309, 0.2599, u), THREE.MathUtils.lerp(-0.0577, -0.0347, u));
        } else {
          const u = (p - 0.86) / 0.14; // lands chute z-29.6, rolls 14 deg, curtain, drops to hopper
          bm.position.set(0, THREE.MathUtils.lerp(0.2599, 0.2, u * u), THREE.MathUtils.lerp(-0.0347, 0.03, u));
        }
      } else {
        bm.visible = false;
      }
    }

    // S1 180 mm PET-lined Chute
    if (typeof state.s1AngleDegOverride === 'number') {
      curChuteAngle = THREE.MathUtils.degToRad(state.s1AngleDegOverride);
    } else {
      const chuteDeg = S1_CHUTE_ANGLES_DEG[state.s1TiltStep] ?? S1_CHUTE_ANGLES_DEG[0];
      const targetChute = THREE.MathUtils.degToRad(chuteDeg);
      const chuteLambda = targetChute > curChuteAngle ? 6.5 : 10.5;
      curChuteAngle = THREE.MathUtils.damp(curChuteAngle, targetChute, chuteLambda, safeDt);
    }
    chutePivot.rotation.x = curChuteAngle;

    // S3 Mouth Gate (flips full 90°)
    curGate = THREE.MathUtils.damp(curGate, state.s3GateOpen, 15, safeDt);
    dischargeGatePivot.rotation.x = -curGate * (Math.PI / 2);

    // S4 Flag Boom + S2 Clamp
    const flagDeg = S4_FLAG_ANGLES_DEG[state.s4FlagStep] ?? S4_FLAG_ANGLES_DEG[0];
    const targetFlag = THREE.MathUtils.degToRad(flagDeg);
    curFlagAngle = THREE.MathUtils.damp(curFlagAngle, targetFlag, 8, safeDt);
    flagArmPivot.rotation.x = -curFlagAngle;
    flagClampPivot.rotation.x = curFlagAngle;

    curClamp = THREE.MathUtils.damp(curClamp, state.s2ClampOpen, 14, safeDt);
    flagClampL.position.x = 0.008 + curClamp * 0.011;
    flagClampR.position.x = -0.008 - curClamp * 0.011;
    carriedFlagGroup.visible = state.hasFlagLoaded;
    // Balance spring: column anchor -> point 95 mm along the arm, so it stretches with angle
    updateSegmentCylinder(
      s4Spring,
      new THREE.Vector3(-0.112, 0.31, 0.04),
      new THREE.Vector3(
        -0.112,
        0.375 + Math.sin(curFlagAngle) * 0.095 - 0.014,
        0.0675 + Math.cos(curFlagAngle) * 0.095
      )
    );

    // S5 Two-Cheek Hook Arm + Detachable Saddle Hook
    const baseHookDeg = S5_HOOK_ANGLES_DEG[state.s5HookStep] ?? 12;
    const hookDeg = state.winchLowering && state.s5HookStep <= 1 ? 2 : baseHookDeg;
    const targetHook = THREE.MathUtils.degToRad(hookDeg);
    curHookAngle = THREE.MathUtils.damp(curHookAngle, targetHook, 9, safeDt);
    hookArmPivot.rotation.x = -curHookAngle;

    if (state.hookLatchedOnBar) {
      _pSaddlePulley.copy(state.hookWorldPos);
      mechanismsGroup.worldToLocal(_pSaddlePulley);
      saddleHookGroup.position.copy(_pSaddlePulley);
      saddleHookGroup.rotation.set(0, 0, 0);
    } else {
      saddleHookGroup.position.set(
        0,
        0.465 + Math.sin(curHookAngle) * 0.235 + 0.015,
        -0.1025 + Math.cos(curHookAngle) * 0.235
      );
      saddleHookGroup.rotation.x = -curHookAngle * 0.25;
    }

    // M4 Winch Drum + Ratchet Gear + Dyneema Cable (passes behind E01/E02 & hopper through Y255)
    winchDrum.rotation.x = state.m4WinchSpool * Math.PI * 10;
    ratchetGear.rotation.x = winchDrum.rotation.x;
    _pWinch.set(0, 0.058, -0.128); // guide roller; vertical run in the z-128 plane, behind crossbars/alu bar
    _pTailPulley.set(0, 0.518, -0.128);
    _pComPulley.set(0, 0.518, -0.0185);
    _pDeadAnchor.set(0, 0.518, 0.004);
    _pSaddlePulley.copy(saddleHookGroup.position).add(new THREE.Vector3(0, -0.044, 0));

    const showCable = activeMaxStep >= 8 && curExplode < 0.05;
    winchCableRear.visible = showCable;
    winchCableTop.visible = showCable;
    winchCableDrop1.visible = showCable;
    winchCableDrop2.visible = showCable;
    winchCableGuide.visible = showCable;
    if (showCable) {
      updateSegmentCylinder(winchCableGuide, new THREE.Vector3(0, 0.05, -0.086), _pWinch); // drum top -> guide
      updateSegmentCylinder(winchCableRear, _pWinch, _pTailPulley);
      updateSegmentCylinder(winchCableTop, _pTailPulley, _pComPulley);
      updateSegmentCylinder(winchCableDrop1, _pComPulley, _pSaddlePulley);
      updateSegmentCylinder(winchCableDrop2, _pSaddlePulley, _pDeadAnchor);
    }

    for (let i = 0; i < 10; i++) {
      const slot = hopperBallSlots[i];
      if (i < state.carriedBallColors.length) {
        slot.visible = true;
        const c = state.carriedBallColors[i];
        (slot.material as THREE.MeshStandardMaterial).color.setHex(
          c === 'orange' ? 0xf97316 : 0x06b6d4
        );
      } else {
        slot.visible = false;
      }
    }

    ruleCageGroup.visible = state.showRuleCage;
    hopperShellMat.opacity = state.xrayHopper ? 0.2 : isSoftwareGl ? 0.34 : 0.62;
  };

  return {
    root,
    rig: {
      chassisGroup,
      drivetrainGroup,
      winchGroup,
      intakeGroup,
      sideFramesGroup,
      columnsGroup,
      hopperGroup,
      mechanismsGroup,
      electronicsGroup,
      electronicsDrawerGroup,
      batteryGroup,
      batterySlideGroup,
      leftWheelMesh,
      rightWheelMesh,
      intakeRoller,
      conveyorCleats,
      chutePivot,
      dischargeGatePivot,
      flagArmPivot,
      flagClampPivot,
      flagClampL,
      flagClampR,
      carriedFlagGroup,
      hookArmPivot,
      saddleHookGroup,
      winchDrum,
      ratchetGear,
      winchCableRear,
      winchCableTop,
      winchCableDrop1,
      winchCableDrop2,
      ruleCageGroup,
      hopperBallSlots,
      transitBallMeshes,
      hopperShellMat,
      interactableMeshes,
    },
    updateKinematics,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
