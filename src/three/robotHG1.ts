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
   * 2: TT Yellow Motor Cassettes (L/R) + PLA-Core Rubber Wheels Ø65×20 + Casters
   * 3: Rear Tail Winch Assembly (M4 + GT2 6:1 + Ø44 Ratchet)
   * 4: 52° Separable Conveyor + Ø60 Roller + Ø5 Shafts + 625 Bearings + PET B13/B10
   * 5: G02 / G03 Monolithic PLA Truss Side Frames
   * 6: 2× Telescoping 12×12 Alu Columns (≤600) + Braces + Top CoM Pulley
   * 7: Monolithic PLA Hopper + Clear Seamless PET Liner + Funnel 96
   * 8: 180 mm PET-Lined Chute (S1 MG996R + S3 MG90S) + Flag Arm (S4+S2) + Hook (S5)
   * 9: P05 Rear Bar + Hidden Rear Electronics Housing E01 & Slide-Out Tray E02
   * 10: E03 Centered Low Sliding 2×18650 Battery Tray (X0, Y190–238)
   */
  assemblyStep: number;
  electronicsDrawerOut: boolean; // slides E02 rear electronics tray out backward
  batterySlideMm: number; // 190..238 mm along centerline X0 (default 214)
  s1TiltStep: number;
  s2ClampOpen: number;
  s3GateOpen: number;
  s4FlagStep: number;
  s5HookStep: number;
  hookLatchedOnBar: boolean;
  hookWorldPos: THREE.Vector3;
  m3IntakeSpin: number;
  m4WinchSpool: number;
  winchLowering?: boolean; // true while Shift+T / Hạ cóc -> S5 nudges to NHẢ CÓC 2°
  hasFlagLoaded: boolean;
  carriedBallColors: Array<'orange' | 'blue'>;
  transitBalls: TransitBallVisual[];
  leftWheelAngle: number;
  rightWheelAngle: number;
  showRuleCage: boolean;
  xrayHopper: boolean;
  selectedSubsystem: string | null;
}

export const S1_CHUTE_ANGLES_DEG = [-88, 9.3, 25.0, 42.7, 44.9] as const;
export const S4_FLAG_ANGLES_DEG = [82, 60, 45, 26, 10.2] as const;
export const S5_HOOK_ANGLES_DEG = [28, 12, 56, 72] as const; // THU 28° (ô 300), LEO 12° (NHẢ CÓC 2° khi hạ cóc), ĐẶT 56°, GIƠ 72°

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
    conveyorCleats: THREE.Mesh[];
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

/**
 * Helper to build a realistic Black MG996R servo inside a 41.4 x 20.7 PLA pocket with 4 slotted mounting ears & 25T horn
 */
function buildMg996rPocketAssembly(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  plaPocketMat: THREE.Material,
  servoBlackMat: THREE.Material,
  aluMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  // PLA Pocket Frame (outer 47 x 26 x 30 mm -> 2.8 mm wall around 41.4 x 20.7)
  const pocketOuter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.026, 0.032, 0.056)),
    plaPocketMat
  );
  pocketOuter.position.set(0, -0.004, 0);
  // Black MG996R Body (40.7 x 19.7 x 42.9 mm)
  const body = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0197, 0.0429, 0.0407)),
    servoBlackMat
  );
  body.position.set(0, 0, 0);
  // Mounting Ears (53.6 mm long, 3.5 mm thick at mounting level 26.6 mm)
  const ears = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0197, 0.0035, 0.054)),
    servoBlackMat
  );
  ears.position.set(0, 0.006, 0);
  // 4x M3 Slotted Ear Screws
  const screwGeo = trackGeo(new THREE.CylinderGeometry(0.0022, 0.0022, 0.006, 10));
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
  // Top boss + 25T Metal Spline Horn (not 3D printed!)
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

/**
 * Helper to build a realistic 9g MG90S Metal-Gear Servo inside a 23.7 x 13.5 PLA pocket with screw ears
 */
function buildMg90sPocketAssembly(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  plaPocketMat: THREE.Material,
  servo9gMat: THREE.Material,
  brassMat: THREE.Material,
  aluMat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const pocket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.018, 0.02, 0.035)),
    plaPocketMat
  );
  pocket.position.set(0, -0.003, 0);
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

/**
 * Builds ThingBot HG-1 — 3D-Printed PLA (300–400 mm bed) Edition:
 * - Coordinates: Nose Y_doc=0 -> +Z_three = +0.1325 m; Rear Y_doc=265 -> -Z_three = -0.1325 m
 * - Right side (+X_doc) -> -X_three; Left side -> +X_three
 * - 275 x 265 mm monolithic PLA truss base & side frames (~2,70 kg est. vs 3,09 kg laser mica)
 */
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

  // PBR Material Library (PLA Truss + PET Liners + Metal Load Path + EVA Bumpers)
  const plaTrussDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x263140, // Matte dark-slate 3D-printed PLA (G01 base, cassettes, pockets)
      metalness: 0.04,
      roughness: 0.64,
    })
  );
  const plaTrussLightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbe4ee, // Cool ivory/light-gray 3D-printed PLA (G02/G03 trusses, hopper/chute cages)
      metalness: 0.04,
      roughness: 0.56,
    })
  );
  const plaAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b, // Warm amber PLA (pulleys, gears, ratchet, funnel dividers, battery latch)
      metalness: 0.06,
      roughness: 0.5,
    })
  );
  const aluFrameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1, // Brushed aluminum (Ø10 mid-tube, 12x12 columns, 282 mm flag boom, saddle)
      metalness: 0.86,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
    })
  );
  const steelShaftMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, // Steel Ø5 shafts, 625 bearings & M3/M4 bolts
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
      color: 0x0f172a, // Black MG996R body
      metalness: 0.18,
      roughness: 0.46,
    })
  );
  const servo9gBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8, // MG90S / SG90 9g servo body
      metalness: 0.12,
      roughness: 0.42,
    })
  );
  const evaBumperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Sacrificial black EVA foam nose/corner pads (not PLA!)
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
      color: 0x0f766e, // Soft teal silicone/foam sleeve Ø60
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
      color: 0xb91c1c, // Red 6V UBEC regulator
      metalness: 0.22,
      roughness: 0.45,
    })
  );
  const ps2RxMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x334155, // PS2 wireless receiver module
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
      color: 0xbae6fd, // Clear PET 0.8-1.0 mm seamless liner inside hopper & chute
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
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData.subsystemId = subsystemId;
        m.layers.enable(1);
        interactableMeshes.push(m);
      }
    });
  };

  // =====================================================================
  // STEP 1: G01 MONOLITHIC PLA TRUSS CHASSIS (275×265) + Ø10 ALU TUBE + EVA
  // =====================================================================
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  // Outer perimeter truss rails (3 mm structural rim at Z=12..24 mm)
  const sideRailGeo = trackGeo(new THREE.BoxGeometry(0.01, 0.018, 0.265));
  const railL = new THREE.Mesh(sideRailGeo, plaTrussDarkMat);
  railL.position.set(0.1325, 0.021, 0);
  const railR = new THREE.Mesh(sideRailGeo, plaTrussDarkMat);
  railR.position.set(-0.1325, 0.021, 0);

  // Open front nose corner gussets (Z=12..24, Y14) leaving X -117..+117 (234 mm) OPEN for ball intake!
  const frontCornerGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.018, 0.016));
  const frontCornerL = new THREE.Mesh(frontCornerGeo, plaTrussDarkMat);
  frontCornerL.position.set(0.1265, 0.021, 0.1245);
  const frontCornerR = new THREE.Mesh(frontCornerGeo, plaTrussDarkMat);
  frontCornerR.position.set(-0.1265, 0.021, 0.1245);

  const midCrossBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.214, 0.026, 0.03)),
    plaTrussDarkMat
  );
  midCrossBeam.position.set(0, 0.026, -0.0425);

  // Ø10 mm Aluminum Mid-Axle Cross Tube running all the way through G01 & locking TT cassettes
  const aluMidTube = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.274, 16)).rotateZ(Math.PI / 2),
    aluFrameMat
  );
  aluMidTube.position.set(0, 0.026, -0.0425);

  const rearCrossBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.275, 0.024, 0.014)),
    plaTrussDarkMat
  );
  rearCrossBeam.position.set(0, 0.024, -0.1255);

  // Open truss bottom deck (Y138..265 -> open lattice ribs, NOT solid plate!)
  const trussDiagGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.008, 0.116));
  [-0.072, 0.072].forEach((tx, idx) => {
    const d1 = new THREE.Mesh(trussDiagGeo, plaTrussDarkMat);
    d1.position.set(tx, 0.016, -0.062);
    d1.rotation.y = (idx === 0 ? 1 : -1) * 0.42;
    chassisGroup.add(d1);
  });

  // Front EVA sacrificial nose bumpers & corner protectors (dark matte EVA, NOT PLA!)
  const evaNoseGeo = trackGeo(new THREE.BoxGeometry(0.02, 0.02, 0.016));
  const evaNoseL = new THREE.Mesh(evaNoseGeo, evaBumperMat);
  evaNoseL.position.set(0.126, 0.016, 0.1245);
  const evaNoseR = new THREE.Mesh(evaNoseGeo, evaBumperMat);
  evaNoseR.position.set(-0.126, 0.016, 0.1245);
  const evaRearCornerGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.022, 0.018));
  const evaCornerL = new THREE.Mesh(evaRearCornerGeo, evaBumperMat);
  evaCornerL.position.set(0.1315, 0.022, -0.1235);
  const evaCornerR = new THREE.Mesh(evaRearCornerGeo, evaBumperMat);
  evaCornerR.position.set(-0.1315, 0.022, -0.1235);

  chassisGroup.add(
    railL,
    railR,
    frontCornerL,
    frontCornerR,
    midCrossBeam,
    aluMidTube,
    rearCrossBeam,
    evaNoseL,
    evaNoseR,
    evaCornerL,
    evaCornerR
  );
  registerGroup(chassisGroup, 'chassis', 1, new THREE.Vector3(0, -0.09, 0));

  // =====================================================================
  // STEP 2: TT MOTOR CASSETTES (3mm WALL) + PLA-CORE RUBBER WHEELS Ø65×20
  // =====================================================================
  const drivetrainGroup = new THREE.Group();
  root.add(drivetrainGroup);

  const ttBodyGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.018, 0.07));
  const cassetteFrameGeo = trackGeo(new THREE.BoxGeometry(0.032, 0.028, 0.076));
  const cassetteClampGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.008, 0.028));

  [-1, 1].forEach((side) => {
    const cx = side * 0.088;
    // 3 mm PLA TT Cassette clamping motor onto Ø10 mid-axle beam (replaceable in 5 min)
    const cassette = new THREE.Mesh(cassetteFrameGeo, plaTrussDarkMat);
    cassette.position.set(cx, 0.032, -0.0425);
    const lockBridge = new THREE.Mesh(cassetteClampGeo, plaAccentMat);
    lockBridge.position.set(cx, 0.05, -0.0425);
    // Yellow TT Motor (M1 Left / M2 Right)
    const ttMotor = new THREE.Mesh(ttBodyGeo, plaAccentMat);
    ttMotor.position.set(cx, 0.033, -0.0425);
    // Cooling vent slots on cassette
    const boltL = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.0022, 0.0022, 0.038, 10)),
      steelShaftMat
    );
    boltL.position.set(cx, 0.036, -0.015);
    const boltR = boltL.clone();
    boltR.position.set(cx, 0.036, -0.07);
    drivetrainGroup.add(cassette, lockBridge, ttMotor, boltL, boltR);
  });

  // Wheels: PLA 3D-printed 6-spoke wheel core + black rubber tire (Ø65 x 19 mm <= 20 mm)
  const buildWheel = (side: -1 | 1) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(side * 0.122, 0.0325, -0.0425);
    const tireGeo = trackGeo(new THREE.CylinderGeometry(0.0325, 0.0325, 0.019, 28));
    tireGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, rubberTireMat);
    // PLA inner hub & spokes (distinct lighter PLA rim inside black rubber tire)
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

  // 4 Ball Casters Ø28 (Y80 & Y240, X±120, bottom +2 mm above mat so Ø65 wheels grip)
  const casterHousingGeo = trackGeo(new THREE.CylinderGeometry(0.0155, 0.0155, 0.012, 16));
  const casterBallGeo = trackGeo(new THREE.SphereGeometry(0.014, 16, 12));
  [
    [0.12, 0.0525],
    [-0.12, 0.0525],
    [0.12, -0.1075],
    [-0.12, -0.1075],
  ].forEach(([cx, cz]) => {
    const h = new THREE.Mesh(casterHousingGeo, plaTrussDarkMat);
    h.position.set(cx, 0.024, cz);
    const b = new THREE.Mesh(casterBallGeo, steelShaftMat);
    b.position.set(cx, 0.016, cz);
    drivetrainGroup.add(h, b);
  });

  registerGroup(drivetrainGroup, 'chassis', 2, new THREE.Vector3(0, -0.04, 0.06));

  // =====================================================================
  // STEP 3: REAR LOW WINCH ASSEMBLY (M4 + GT2 6:1 16T:96T + Ø20×34 DRUM + Ø44 RATCHET)
  // =====================================================================
  const winchGroup = new THREE.Group();
  root.add(winchGroup);

  const winchAluCheekGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.044, 0.044));
  const winchPlaMountGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.046, 0.048));
  const winchCheekL = new THREE.Mesh(winchAluCheekGeo, aluFrameMat);
  winchCheekL.position.set(0.024, 0.044, -0.1025);
  const winchCheekR = new THREE.Mesh(winchAluCheekGeo, aluFrameMat);
  winchCheekR.position.set(-0.024, 0.044, -0.1025);
  const winchPlaBossL = new THREE.Mesh(winchPlaMountGeo, plaTrussDarkMat);
  winchPlaBossL.position.set(0.029, 0.044, -0.1025);
  const winchPlaBossR = new THREE.Mesh(winchPlaMountGeo, plaTrussDarkMat);
  winchPlaBossR.position.set(-0.029, 0.044, -0.1025);

  const winchShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.092, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  winchShaft.position.set(0, 0.044, -0.1025);

  const winchDrum = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.034, 18)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  winchDrum.position.set(0, 0.044, -0.1025);

  // Ø36 mm Drum Flanges + Rear Y255 cable guide roller (keeps entire winch inside Y265!)
  const flangeGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.003, 18)).rotateZ(Math.PI / 2);
  const flangeL = new THREE.Mesh(flangeGeo, aluFrameMat);
  flangeL.position.set(0.017, 0.044, -0.1025);
  const flangeR = new THREE.Mesh(flangeGeo, aluFrameMat);
  flangeR.position.set(-0.017, 0.044, -0.1025);
  const tailGuideRoller = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.016, 14)).rotateZ(Math.PI / 2),
    brassMat
  );
  tailGuideRoller.position.set(0, 0.048, -0.1225);

  const ratchetGear = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.004, 18)).rotateZ(Math.PI / 2),
    redSwitchMat
  );
  ratchetGear.position.set(0.036, 0.044, -0.1025);
  const ratchetPawl = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.004, 0.006, 0.022)),
    steelShaftMat
  );
  ratchetPawl.position.set(0.036, 0.067, -0.095);
  ratchetPawl.rotation.x = 0.28;

  // GT2 6:1 (16T motor pulley -> 96T drum pulley + visible GT2 belt)
  const gt2Large = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 24)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  gt2Large.position.set(-0.038, 0.044, -0.1025);
  const gt2Small = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 12)).rotateZ(Math.PI / 2),
    brassMat
  );
  gt2Small.position.set(-0.038, 0.044, -0.068);
  const winchBeltA = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.003, 0.04)),
    darkAnodizedMat
  );
  winchBeltA.position.set(-0.038, 0.06, -0.085);
  winchBeltA.rotation.x = 0.42;
  const winchBeltB = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.003, 0.04)),
    darkAnodizedMat
  );
  winchBeltB.position.set(-0.038, 0.028, -0.085);
  winchBeltB.rotation.x = -0.42;

  const m4Motor = new THREE.Mesh(ttBodyGeo, plaAccentMat);
  m4Motor.position.set(-0.056, 0.044, -0.068);

  winchGroup.add(
    winchCheekL,
    winchCheekR,
    winchPlaBossL,
    winchPlaBossR,
    winchShaft,
    winchDrum,
    flangeL,
    flangeR,
    tailGuideRoller,
    ratchetGear,
    ratchetPawl,
    gt2Large,
    gt2Small,
    winchBeltA,
    winchBeltB,
    m4Motor
  );
  registerGroup(winchGroup, 'climber', 3, new THREE.Vector3(0, -0.02, -0.16));

  // =====================================================================
  // STEP 4: Ø60 SOFT ROLLER, B13 PET SCOOP & SEPARABLE 52° CONVEYOR (M3)
  // =====================================================================
  const intakeGroup = new THREE.Group();
  root.add(intakeGroup);

  // B13 Curved Clear PET Scoop (0.8-1.0 mm, smooth, 3 cleat slots)
  const b13Shape = new THREE.Shape();
  b13Shape.moveTo(0.124, 0.003);
  b13Shape.lineTo(0.064, 0.003);
  b13Shape.lineTo(0.032, 0.032);
  b13Shape.lineTo(0.032, 0.034);
  b13Shape.lineTo(0.064, 0.005);
  b13Shape.lineTo(0.124, 0.005);
  b13Shape.closePath();
  const b13Geo = trackGeo(
    new THREE.ExtrudeGeometry(b13Shape, { depth: 0.228, bevelEnabled: false })
  );
  b13Geo.rotateY(-Math.PI / 2);
  const scoopLip = new THREE.Mesh(b13Geo, petSheetMat);
  scoopLip.position.set(0.114, 0, 0);
  intakeGroup.add(scoopLip);

  // Ø60 Intake Roller: 3D-printed PLA Ø34 core + Ø5 steel shaft + soft teal foam sleeve
  const intakeRoller = new THREE.Group();
  intakeRoller.position.set(0, 0.066, 0.0945);
  const rollerShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.278, 12)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  const plaCore = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.017, 0.017, 0.244, 18)).rotateZ(Math.PI / 2),
    plaTrussLightMat
  );
  const foamMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.238, 24)).rotateZ(Math.PI / 2),
    softFoamMat
  );
  const flushStripeGeo = trackGeo(new THREE.BoxGeometry(0.239, 0.004, 0.005));
  for (let s = 0; s < 6; s++) {
    const stripe = new THREE.Mesh(flushStripeGeo, siliconeLipMat);
    const ang = (s * Math.PI) / 3;
    stripe.position.set(0, Math.sin(ang) * 0.0285, Math.cos(ang) * 0.0285);
    stripe.rotation.x = -ang;
    intakeRoller.add(stripe);
  }
  intakeRoller.add(rollerShaft, plaCore, foamMesh);
  intakeGroup.add(intakeRoller);

  // 625 Ball Bearings at Roller Ends (Ø16 mm)
  const bearingGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.005, 16)).rotateZ(Math.PI / 2);
  [-0.132, 0.132].forEach((bx) => {
    const br = new THREE.Mesh(bearingGeo, steelShaftMat);
    br.position.set(bx, 0.066, 0.0945);
    intakeGroup.add(br);
  });

  // B12 Clear PET Upper Guard
  const b12Guard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.242, 0.0025, 0.065)),
    petSheetMat
  );
  b12Guard.position.set(0, 0.106, 0.092);
  b12Guard.rotation.x = 0.22;
  intakeGroup.add(b12Guard);

  // 52.0° Separable Conveyor Cheeks (196 mm inner width per D5/E16! + Aux Shaft Y72 Z128 + Crossed PU Belt)
  const lowPos = new THREE.Vector3(0, 0.04, 0.0305);
  const highPos = new THREE.Vector3(0, 0.186, -0.0835);
  const auxShaftPos = new THREE.Vector3(0, 0.128, 0.0605); // Y72 Z128 Ø5 aux shaft per D3
  const convVec = highPos.clone().sub(lowPos);
  const convLen = convVec.length();
  const convAngle = Math.atan2(convVec.y, -convVec.z);
  const convMid = lowPos.clone().add(highPos).multiplyScalar(0.5);

  const convShaftGeo = trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.214, 12)).rotateZ(Math.PI / 2);
  const convHighShaftGeo = trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.246, 12)).rotateZ(Math.PI / 2);
  const pulleyGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.014, 16)).rotateZ(Math.PI / 2);
  [lowPos, highPos].forEach((pos, idx) => {
    const shaft = new THREE.Mesh(idx === 1 ? convHighShaftGeo : convShaftGeo, steelShaftMat);
    shaft.position.copy(pos);
    const pL = new THREE.Mesh(pulleyGeo, plaAccentMat);
    pL.position.set(0.084, pos.y, pos.z);
    const pR = new THREE.Mesh(pulleyGeo, plaAccentMat);
    pR.position.set(-0.084, pos.y, pos.z);
    const brL = new THREE.Mesh(bearingGeo, steelShaftMat);
    brL.position.set(0.099, pos.y, pos.z);
    const brR = new THREE.Mesh(bearingGeo, steelShaftMat);
    brR.position.set(-0.099, pos.y, pos.z);
    intakeGroup.add(shaft, pL, pR, brL, brR);
  });

  // Aux Ø5 shaft at Y72 Z128 with 625 bearings & PU drive pulley
  const auxShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.246, 12)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  auxShaft.position.copy(auxShaftPos);
  const auxPulley = new THREE.Mesh(pulleyGeo, plaAccentMat);
  auxPulley.position.set(0.114, auxShaftPos.y, auxShaftPos.z);
  const highEndPulley = new THREE.Mesh(pulleyGeo, plaAccentMat);
  highEndPulley.position.set(0.114, highPos.y, highPos.z);
  const rollerEndPulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  rollerEndPulley.position.set(0.114, 0.066, 0.0945);
  intakeGroup.add(auxShaft, auxPulley, highEndPulley, rollerEndPulley);

  // Lower/upper rotating pulleys (side-mounted at X=+0.084)
  const lowerPulley = new THREE.Mesh(pulleyGeo, plaAccentMat);
  lowerPulley.position.set(0.084, lowPos.y, lowPos.z);
  const upperPulley = new THREE.Mesh(pulleyGeo, plaAccentMat);
  upperPulley.position.set(0.084, highPos.y, highPos.z);
  intakeGroup.add(lowerPulley, upperPulley);

  // Separable PLA Conveyor Side Cheeks (inner clear width 196 mm -> cheeks at X ±0.0995)
  const convCheekGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.062, convLen + 0.055));
  const convCheekL = new THREE.Mesh(convCheekGeo, plaTrussDarkMat);
  convCheekL.position.set(0.0995, convMid.y + 0.016, convMid.z);
  convCheekL.rotation.x = convAngle;
  const convCheekR = new THREE.Mesh(convCheekGeo, plaTrussDarkMat);
  convCheekR.position.set(-0.0995, convMid.y + 0.016, convMid.z);
  convCheekR.rotation.x = convAngle;
  intakeGroup.add(convCheekL, convCheekR);

  // Smooth PET slider bed + Dual GT2 belts + B19 PET guard
  const beltBed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.162, 0.003, convLen)),
    petSheetMat
  );
  beltBed.position.copy(convMid);
  beltBed.rotation.x = convAngle;
  const roundBeltGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.018, convLen));
  const roundBeltL = new THREE.Mesh(roundBeltGeo, plaAccentMat);
  roundBeltL.position.set(0.084, convMid.y, convMid.z);
  roundBeltL.rotation.x = convAngle;
  const roundBeltR = new THREE.Mesh(roundBeltGeo, plaAccentMat);
  roundBeltR.position.set(-0.084, convMid.y, convMid.z);
  roundBeltR.rotation.x = convAngle;
  const b19Guard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.194, 0.0025, convLen * 0.65)),
    petSheetMat
  );
  b19Guard.position.set(0, convMid.y + 0.036, convMid.z + 0.028);
  b19Guard.rotation.x = convAngle;
  intakeGroup.add(beltBed, roundBeltL, roundBeltR, b19Guard);

  // Crossed PU Ø3 Round Belt (aux shaft Y72 Z128 <-> Ø60 roller Y38 Z66 -> opposite spin per D4!)
  const crossStrandGeo = trackGeo(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 8));
  const pAuxTop = new THREE.Vector3(0.114, auxShaftPos.y + 0.009, auxShaftPos.z);
  const pAuxBot = new THREE.Vector3(0.114, auxShaftPos.y - 0.009, auxShaftPos.z);
  const pRollTop = new THREE.Vector3(0.114, 0.066 + 0.013, 0.0945);
  const pRollBot = new THREE.Vector3(0.114, 0.066 - 0.013, 0.0945);
  const crossBelt1 = new THREE.Mesh(crossStrandGeo, cableMat);
  updateSegmentCylinder(crossBelt1, pAuxTop, pRollBot);
  const crossBelt2 = new THREE.Mesh(crossStrandGeo, cableMat);
  updateSegmentCylinder(crossBelt2, pAuxBot, pRollTop);
  // M3 Upper Belt linking highPos -> auxShaftPos
  const m3LinkBelt = new THREE.Mesh(crossStrandGeo, darkAnodizedMat);
  updateSegmentCylinder(
    m3LinkBelt,
    new THREE.Vector3(0.114, highPos.y, highPos.z),
    auxShaftPos.clone().setX(0.114)
  );
  intakeGroup.add(crossBelt1, crossBelt2, m3LinkBelt);

  // 8 Animated Comb Cleats (192 mm wide inside 196 mm conveyor bed)
  const conveyorCleats: THREE.Mesh[] = [];
  const cleatGeo = trackGeo(new THREE.BoxGeometry(0.19, 0.025, 0.0035));
  for (let c = 0; c < 8; c++) {
    const cleat = new THREE.Mesh(cleatGeo, siliconeLipMat);
    intakeGroup.add(cleat);
    conveyorCleats.push(cleat);
  }

  // B10 Curved Clear PET Hood (inner R=82 mm clears R50-72 ball trajectory by >=8 mm per D8/E18!)
  const hoodGeo = trackGeo(
    new THREE.CylinderGeometry(0.082, 0.082, 0.194, 18, 1, true, -Math.PI * 0.25, Math.PI * 0.95)
  ).rotateZ(Math.PI / 2);
  const b10Hood = new THREE.Mesh(hoodGeo, petSheetMat);
  b10Hood.position.copy(highPos);
  intakeGroup.add(b10Hood);

  // M3 Yellow TT Motor driving upper conveyor + aux shaft + Ø60 roller
  const m3Motor = new THREE.Mesh(ttBodyGeo, plaAccentMat);
  m3Motor.position.set(0.116, 0.186, -0.065);
  intakeGroup.add(m3Motor);

  registerGroup(intakeGroup, 'intake', 4, new THREE.Vector3(0, 0.06, 0.17));

  // =====================================================================
  // STEP 5: G02 / G03 MONOLITHIC PLA TRUSS SIDE FRAMES (265×178×22 mm)
  // =====================================================================
  const sideFramesGroup = new THREE.Group();
  root.add(sideFramesGroup);

  // Open-truss side frame with 4 large lightweight rounded cutouts & diagonal truss ribs!
  const k01TrussShape = new THREE.Shape();
  k01TrussShape.moveTo(-0.1325, 0.012);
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
  // 4 truss cutouts (leaving 10-12 mm perimeter rim & diagonal struts between cutouts!)
  addTrussCutout(0.056, 0.108, 0.032, 0.146);
  addTrussCutout(-0.008, 0.044, 0.032, 0.156);
  addTrussCutout(-0.068, -0.018, 0.062, 0.166);
  addTrussCutout(-0.118, -0.078, 0.048, 0.166);

  const g02Geo = trackGeo(
    new THREE.ExtrudeGeometry(k01TrussShape, { depth: 0.0035, bevelEnabled: false })
  );
  g02Geo.rotateY(-Math.PI / 2);

  const g02Left = new THREE.Mesh(g02Geo, plaTrussLightMat);
  g02Left.position.set(0.1375, 0, 0);
  const g03Right = new THREE.Mesh(g02Geo, plaTrussLightMat);
  g03Right.position.set(-0.134, 0, 0);
  sideFramesGroup.add(g02Left, g03Right);

  // Inner 3 mm diagonal truss ribs & upper cross tie bars
  const trussRibGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.008, 0.088));
  [-0.133, 0.133].forEach((sx) => {
    const r1 = new THREE.Mesh(trussRibGeo, plaTrussDarkMat);
    r1.position.set(sx, 0.095, 0.02);
    r1.rotation.x = 0.88;
    const r2 = new THREE.Mesh(trussRibGeo, plaTrussDarkMat);
    r2.position.set(sx, 0.105, -0.042);
    r2.rotation.x = -0.82;
    sideFramesGroup.add(r1, r2);
  });

  // Upper front cross tie bars + Red Aiming Sights
  const sightGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.004, 0.028));
  const flagSight = new THREE.Mesh(sightGeo, redSwitchMat);
  flagSight.position.set(-0.13, 0.192, 0.112);
  const centerSight = new THREE.Mesh(sightGeo, redSwitchMat);
  centerSight.position.set(0, 0.165, 0.122);
  const upperRearAluBar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0045, 0.0045, 0.272, 12)).rotateZ(Math.PI / 2),
    aluFrameMat
  );
  upperRearAluBar.position.set(0, 0.172, -0.1235);
  sideFramesGroup.add(flagSight, centerSight, upperRearAluBar);

  registerGroup(sideFramesGroup, 'chassis', 5, new THREE.Vector3(0.16, 0.04, 0));

  // =====================================================================
  // STEP 6: 2× TELESCOPING ALU COLUMNS (15×15 LOWER + 12×12 UPPER, Ø5 PIN) + BRACES
  // =====================================================================
  const columnsGroup = new THREE.Group();
  root.add(columnsGroup);

  const lowerColGeo = trackGeo(new THREE.BoxGeometry(0.015, 0.34, 0.015));
  const upperColGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.32, 0.012));
  const colFootGeo = trackGeo(new THREE.BoxGeometry(0.024, 0.055, 0.026)); // 3 mm PLA reinforced boss
  const colPinGeo = trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.024, 10)).rotateZ(Math.PI / 2);

  [-0.125, 0.125].forEach((cx) => {
    const foot = new THREE.Mesh(colFootGeo, plaTrussDarkMat);
    foot.position.set(cx, 0.042, -0.1155);
    const lowerC = new THREE.Mesh(lowerColGeo, aluFrameMat);
    lowerC.position.set(cx, 0.185, -0.1155); // Z15..355
    const upperC = new THREE.Mesh(upperColGeo, aluFrameMat);
    upperC.position.set(cx, 0.38, -0.1155); // Z220..540 -> 135 mm overlap (>=120 per G1!)
    const lockPin1 = new THREE.Mesh(colPinGeo, steelShaftMat);
    lockPin1.position.set(cx, 0.25, -0.1155);
    const lockPin2 = new THREE.Mesh(colPinGeo, steelShaftMat);
    lockPin2.position.set(cx, 0.33, -0.1155);

    const braceStart = new THREE.Vector3(cx, 0.47, -0.1155);
    const braceEnd = new THREE.Vector3(cx, 0.07, 0.0205);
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
  });

  const crossbarGeo = trackGeo(new THREE.BoxGeometry(0.264, 0.014, 0.014));
  const topCrossbar = new THREE.Mesh(crossbarGeo, aluFrameMat);
  topCrossbar.position.set(0, 0.5, -0.1155);
  const midCrossbar = new THREE.Mesh(crossbarGeo, aluFrameMat);
  midCrossbar.position.set(0, 0.3, -0.1155);

  const railBoomGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.015, 0.125));
  const railBoomL = new THREE.Mesh(railBoomGeo, aluFrameMat);
  railBoomL.position.set(0.035, 0.505, -0.056);
  const railBoomR = new THREE.Mesh(railBoomGeo, aluFrameMat);
  railBoomR.position.set(-0.035, 0.505, -0.056);

  const comPulleyGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.016, 16)).rotateZ(Math.PI / 2);
  const comPulley = new THREE.Mesh(comPulleyGeo, brassMat);
  comPulley.position.set(0, 0.505, -0.0185);
  const tailPulleyGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 16)).rotateZ(Math.PI / 2);
  const tailPulley = new THREE.Mesh(tailPulleyGeo, brassMat);
  tailPulley.position.set(0, 0.495, -0.1225);

  columnsGroup.add(topCrossbar, midCrossbar, railBoomL, railBoomR, comPulley, tailPulley);
  registerGroup(columnsGroup, 'climber', 6, new THREE.Vector3(0, 0.18, -0.12));

  // =====================================================================
  // STEP 7: MONOLITHIC PLA HOPPER FRAME + CLEAR SEAMLESS PET LINER (Z163→189)
  // =====================================================================
  const hopperGroup = new THREE.Group();
  root.add(hopperGroup);

  // Outer PLA 2.0 mm monolithic truss rim & ribs (holds continuous PET 0.8-1.0 mm liner!)
  const hopRimGeo = trackGeo(new THREE.BoxGeometry(0.234, 0.006, 0.006));
  const hopFrontRim = new THREE.Mesh(hopRimGeo, plaTrussLightMat);
  hopFrontRim.position.set(0, 0.163, 0.108);
  const hopBackRimL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.006, 0.21)),
    plaTrussLightMat
  );
  hopBackRimL.position.set(0.114, 0.178, 0.005);
  hopBackRimL.rotation.x = THREE.MathUtils.degToRad(7.2);
  const hopBackRimR = hopBackRimL.clone();
  hopBackRimR.position.set(-0.114, 0.178, 0.005);

  // Continuous Clear PET Floor & Side Walls (balls ONLY touch smooth PET, never FDM layer ridges!)
  const hopSolidPET = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.23, 0.002, 0.132)),
    hopperShellMat
  );
  hopSolidPET.position.set(0, 0.171, 0.043);
  hopSolidPET.rotation.x = THREE.MathUtils.degToRad(7.2);

  const hopStripGeo = trackGeo(new THREE.BoxGeometry(0.011, 0.002, 0.078));
  const hopStripL = new THREE.Mesh(hopStripGeo, hopperShellMat);
  hopStripL.position.set(0.1095, 0.184, -0.059);
  hopStripL.rotation.x = THREE.MathUtils.degToRad(7.2);
  const hopStripR = new THREE.Mesh(hopStripGeo, hopperShellMat);
  hopStripR.position.set(-0.1095, 0.184, -0.059);
  hopStripR.rotation.x = THREE.MathUtils.degToRad(7.2);

  const hopSideGeo = trackGeo(new THREE.BoxGeometry(0.002, 0.06, 0.208));
  const hopSideL = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideL.position.set(0.116, 0.206, 0.005);
  hopSideL.rotation.x = THREE.MathUtils.degToRad(7.2);
  const hopSideR = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideR.position.set(-0.116, 0.206, 0.005);
  hopSideR.rotation.x = THREE.MathUtils.degToRad(7.2);
  // Rear clear PET hopper wall at Y231 (z=-0.099, 24 mm clear in front of Y255 winch cable) + 4 PET discharge strips (E17)
  const hopRearWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.232, 0.06, 0.002)),
    hopperShellMat
  );
  hopRearWall.position.set(0, 0.219, -0.099);
  const stripGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.002, 0.076));
  [-0.072, -0.024, 0.024, 0.072].forEach((sx) => {
    const ds = new THREE.Mesh(stripGeo, petSheetMat);
    ds.position.set(sx, 0.184, -0.059);
    ds.rotation.x = THREE.MathUtils.degToRad(7.2);
    hopperGroup.add(ds);
  });

  // PLA stiffening ribs underneath hopper floor + 4 mounting screw bosses
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.016, 0.128));
  const b16L = new THREE.Mesh(ribGeo, plaTrussDarkMat);
  b16L.position.set(0.06, 0.161, 0.043);
  b16L.rotation.x = THREE.MathUtils.degToRad(7.2);
  const b16R = new THREE.Mesh(ribGeo, plaTrussDarkMat);
  b16R.position.set(-0.06, 0.161, 0.043);
  b16R.rotation.x = THREE.MathUtils.degToRad(7.2);

  // Asymmetric Funnel 30°/45° PET-lined + B18 PLA Divider
  const b05L = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.003, 0.052, 0.135)),
    petSheetMat
  );
  b05L.position.set(0.0815, 0.194, 0.0505);
  b05L.rotation.y = THREE.MathUtils.degToRad(30);
  const b05R = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.003, 0.052, 0.095)),
    petSheetMat
  );
  b05R.position.set(-0.0815, 0.192, 0.075);
  b05R.rotation.y = -THREE.MathUtils.degToRad(45);
  const b18Divider = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.003, 0.032, 0.055)),
    plaAccentMat
  );
  b18Divider.position.set(0, 0.186, 0.028);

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
    b18Divider
  );

  // 10 Hopper Ball Slots + 4 Animated Conveyor-Transit Balls
  const hopperBallSlots: THREE.Mesh[] = [];
  const slotBallGeo = trackGeo(new THREE.SphereGeometry(0.0195, 14, 10));
  const slotCoords: Array<[number, number]> = [
    [0.024, 0.088], [-0.024, 0.088],
    [0.048, 0.044], [0, 0.044], [-0.048, 0.044],
    [0.072, -0.002], [0.024, -0.002], [-0.024, -0.002], [-0.072, -0.002],
    [0, -0.048],
  ];
  for (let i = 0; i < 10; i++) {
    const bMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.25, metalness: 0.05 })
    );
    const bMesh = new THREE.Mesh(slotBallGeo, bMat);
    const [sx, sz] = slotCoords[i];
    const floorY = 0.163 + (0.1085 - sz) * Math.tan(THREE.MathUtils.degToRad(7.2));
    bMesh.position.set(sx, floorY + 0.021, sz);
    bMesh.visible = false;
    hopperGroup.add(bMesh);
    hopperBallSlots.push(bMesh);
  }

  // Animated 3D conveyor transit balls (attached to root so they stay smooth even in Arena/CAD)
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

  // S1 Bracket + Black MG996R in 41.4×20.7 pocket + Ø5 steel shaft + 625 bearings + 1.25:1 GT2 Belt Drive
  const b09Geo = trackGeo(new THREE.BoxGeometry(0.005, 0.068, 0.044));
  const b09L = new THREE.Mesh(b09Geo, plaTrussDarkMat);
  b09L.position.set(0.056, 0.174, 0.104);
  const b09R = new THREE.Mesh(b09Geo, plaTrussDarkMat);
  b09R.position.set(-0.056, 0.174, 0.104);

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
  s1ServoAsm.position.set(0.088, 0.145, 0.078);
  s1ServoAsm.rotation.z = Math.PI / 2;

  // 1.25:1 GT2 Speed-Up Belt linking S1 MG996R pulley to chute shaft pulley
  const s1Belt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.018, 0.036)),
    darkAnodizedMat
  );
  s1Belt.position.set(0.072, 0.153, 0.094);
  s1Belt.rotation.x = -0.42;
  mechanismsGroup.add(
    b09L,
    b09R,
    s1Shaft,
    s1BrL,
    s1BrR,
    s1PulleyShaft,
    s1PulleyServo,
    s1ServoAsm,
    s1Belt
  );

  // Chute 180 mm (Monolithic PLA outer truss frame + Smooth Continuous Clear PET Liner)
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

  const chuteWallGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.034, 0.184));
  const chuteWallL = new THREE.Mesh(chuteWallGeo, plaTrussLightMat);
  chuteWallL.position.set(0.0505, 0.015, 0.088);
  const chuteWallR = new THREE.Mesh(chuteWallGeo, plaTrussLightMat);
  chuteWallR.position.set(-0.0505, 0.015, 0.088);
  const chuteInnerPetL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.0015, 0.03, 0.182)),
    petSheetMat
  );
  chuteInnerPetL.position.set(0.048, 0.014, 0.088);
  const chuteInnerPetR = chuteInnerPetL.clone();
  chuteInnerPetR.position.set(-0.048, 0.014, 0.088);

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

  // Detachable S3 Gate Assembly at mouth (20 mm from mouth, axis 52 mm above chute floor, flips full 90° per E8!)
  const dischargeGatePivot = new THREE.Group();
  dischargeGatePivot.position.set(0, 0.052, 0.16);
  const gateUpper = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.092, 0.042, 0.003)),
    redSwitchMat
  );
  gateUpper.position.set(0, -0.021, 0);
  const toothGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.008, 0.003));
  [-0.032, 0, 0.032].forEach((tx) => {
    const tooth = new THREE.Mesh(toothGeo, siliconeLipMat);
    tooth.position.set(tx, -0.046, 0);
    dischargeGatePivot.add(tooth);
  });
  dischargeGatePivot.add(gateUpper);

  const s3ServoAsm = buildMg90sPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo9gBlueMat,
    brassMat,
    steelShaftMat
  );
  s3ServoAsm.position.set(-0.062, 0.044, 0.142);
  s3ServoAsm.rotation.z = -Math.PI / 2;
  const s3Pushrod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0012, 0.0012, 0.024, 8)).rotateX(Math.PI / 2),
    steelShaftMat
  );
  s3Pushrod.position.set(-0.056, 0.052, 0.151);

  chutePivot.add(
    chuteFloorPET,
    chutePlaFrame,
    chuteWallL,
    chuteWallR,
    chuteInnerPetL,
    chuteInnerPetR,
    gaugeL,
    gaugeR,
    b17Skirt,
    dischargeGatePivot,
    s3ServoAsm,
    s3Pushrod
  );

  // Right-Side Aluminum Flag Arm (X=-130, Y65 Z375, L=282) + MG996R at 71.8 mm center + GT2 20T:36T (1.8:1) + Balance Spring (F1-F3)
  const flagColumn = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.012, 0.345, 0.012)),
    aluFrameMat
  );
  flagColumn.position.set(-0.128, 0.215, 0.0675);
  const s4ServoAsm = buildMg996rPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo996BlackMat,
    aluFrameMat,
    brassMat
  );
  s4ServoAsm.position.set(-0.126, 0.3032, 0.0675); // exact 71.8 mm below y=0.375 per F2
  s4ServoAsm.rotation.z = -Math.PI / 2;
  const s4LowerPulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.012, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  s4LowerPulley.position.set(-0.138, 0.3032, 0.0675);
  const gt2PulleyFlag = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 18)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  gt2PulleyFlag.position.set(-0.138, 0.375, 0.0675);
  const s4Shaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.042, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  s4Shaft.position.set(-0.13, 0.375, 0.0675);
  const s4Belt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.078, 0.022)),
    darkAnodizedMat
  );
  s4Belt.position.set(-0.138, 0.339, 0.0675);
  // Mandatory S4 Balance Spring (F3)
  const s4Spring = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0055, 0.0055, 0.068, 12)),
    steelShaftMat
  );
  s4Spring.position.set(-0.118, 0.345, 0.088);
  s4Spring.rotation.x = 0.48;
  mechanismsGroup.add(
    flagColumn,
    s4ServoAsm,
    s4LowerPulley,
    gt2PulleyFlag,
    s4Shaft,
    s4Belt,
    s4Spring
  );

  const flagArmPivot = new THREE.Group();
  flagArmPivot.position.set(-0.13, 0.375, 0.0675);
  mechanismsGroup.add(flagArmPivot);

  const boomBarGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.024, 0.286));
  const boomBarL = new THREE.Mesh(boomBarGeo, aluFrameMat);
  boomBarL.position.set(0.01, 0, 0.139);
  const boomBarR = new THREE.Mesh(boomBarGeo, aluFrameMat);
  boomBarR.position.set(-0.01, 0, 0.139);
  flagArmPivot.add(boomBarL, boomBarR);

  const flagClampPivot = new THREE.Group();
  flagClampPivot.position.set(0, 0, 0.282);
  flagArmPivot.add(flagClampPivot);

  // S2 9g MG90S Servo inside free-hanging clamp head + crank/M3 tie rod (F7)
  const s2ServoAsm = buildMg90sPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo9gBlueMat,
    brassMat,
    steelShaftMat
  );
  s2ServoAsm.position.set(0, -0.01, 0);
  const s2LinkRod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0012, 0.0012, 0.022, 8)),
    steelShaftMat
  );
  s2LinkRod.position.set(0.006, -0.022, 0.008);
  flagClampPivot.add(s2ServoAsm, s2LinkRod);

  const clampJawGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.018, 0.024));
  const flagClampL = new THREE.Mesh(clampJawGeo, plaAccentMat);
  flagClampL.position.set(0.01, -0.032, 0);
  const flagClampR = new THREE.Mesh(clampJawGeo, plaAccentMat);
  flagClampR.position.set(-0.01, -0.032, 0);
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
    trackGeo(new THREE.BoxGeometry(0.003, 0.085, 0.125)),
    redSwitchMat
  );
  pennantMesh.position.set(0, 0.14, -0.065);
  carriedFlagGroup.add(flagConeMesh, pennantMesh);
  flagClampPivot.add(carriedFlagGroup);

  // S5 Two-Cheek Hook Arm at X±23 (never cuts X=0 winch cable!) + Black MG996R + 1.8:1 GT2 + Saddle Hook (Ø30 rollers @ 70 mm)
  const s5ServoAsm = buildMg996rPocketAssembly(
    trackGeo,
    plaTrussDarkMat,
    servo996BlackMat,
    aluFrameMat,
    brassMat
  );
  s5ServoAsm.position.set(0.046, 0.42, -0.1025);
  s5ServoAsm.rotation.z = Math.PI / 2;
  const s5Pulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16)).rotateZ(Math.PI / 2),
    plaAccentMat
  );
  s5Pulley.position.set(0.03, 0.465, -0.1025);
  const s5Belt = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.006, 0.048, 0.018)),
    darkAnodizedMat
  );
  s5Belt.position.set(0.03, 0.443, -0.1025);
  const s5Shaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.0025, 0.0025, 0.072, 10)).rotateZ(Math.PI / 2),
    steelShaftMat
  );
  s5Shaft.position.set(0, 0.465, -0.1025);
  mechanismsGroup.add(s5ServoAsm, s5Pulley, s5Belt, s5Shaft);

  const hookArmPivot = new THREE.Group();
  hookArmPivot.position.set(0, 0.465, -0.1025);
  mechanismsGroup.add(hookArmPivot);

  // Two side cheeks at X ±23 mm + root cross-bridge near pivot (leaves X=0 open for cable!)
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

  // Detachable Saddle Hook: inner aluminum gap 34 mm (X ±19), 2× Ø30 rollers spaced 70 mm (±35 mm), Ø32 moving pulley
  const saddleHookGroup = new THREE.Group();
  const saddleSideGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.072, 0.104));
  const sSideL = new THREE.Mesh(saddleSideGeo, aluFrameMat);
  sSideL.position.set(0.019, 0, 0);
  const sSideR = new THREE.Mesh(saddleSideGeo, aluFrameMat);
  sSideR.position.set(-0.019, 0, 0);
  const hRollerGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.032, 16)).rotateZ(Math.PI / 2); // Ø30 per G5
  const hRoller1 = new THREE.Mesh(hRollerGeo, brassMat);
  hRoller1.position.set(0, 0.024, 0.035); // 70 mm spacing
  const hRoller2 = new THREE.Mesh(hRollerGeo, brassMat);
  hRoller2.position.set(0, 0.024, -0.035);
  const latchMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.032, 0.008, 0.024)),
    redSwitchMat
  );
  latchMesh.position.set(0, -0.014, 0);
  const movingPulley = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 16)).rotateZ(Math.PI / 2), // Ø32 per G5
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
  mechanismsGroup.add(winchCableRear, winchCableTop, winchCableDrop1, winchCableDrop2);

  registerGroup(mechanismsGroup, 'flagArm', 8, new THREE.Vector3(-0.14, 0.08, 0.14));

  // =====================================================================
  // STEP 9: P05 REAR BAR + HIDDEN REAR ELECTRONICS BAY (E01 / E02)
  // Region: Y192-246 (z=-0.0595..-0.1135) -> leaves clean 9 mm slot in front of Y255 winch cable!
  // =====================================================================
  const electronicsGroup = new THREE.Group();
  root.add(electronicsGroup);

  // P05 Tool-Free Quick-Release Rear Bar (hinged/removable access gate at Y262 with cable slot notch)
  const p05BarL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.126, 0.022, 0.006)),
    plaAccentMat
  );
  p05BarL.position.set(0.071, 0.128, -0.1295);
  const p05BarR = p05BarL.clone();
  p05BarR.position.set(-0.071, 0.128, -0.1295);
  electronicsGroup.add(p05BarL, p05BarR);

  // E01 Fixed Vented PLA Housing (above winch pulley Z74, below return cleats Z121 -> Z76..116, Y198..240)
  const e01Bottom = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.184, 0.003, 0.044)),
    plaTrussDarkMat
  );
  e01Bottom.position.set(0, 0.076, -0.087);
  const e01WallGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.04, 0.044));
  const e01WallL = new THREE.Mesh(e01WallGeo, plaTrussDarkMat);
  e01WallL.position.set(0.091, 0.096, -0.087);
  const e01WallR = new THREE.Mesh(e01WallGeo, plaTrussDarkMat);
  e01WallR.position.set(-0.091, 0.096, -0.087);
  electronicsGroup.add(e01Bottom, e01WallL, e01WallR);

  // E02 Slide-Out Modular Electronics Tray (slides backward along -Z!)
  const electronicsDrawerGroup = new THREE.Group();
  electronicsGroup.add(electronicsDrawerGroup);

  const e02Floor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.174, 0.003, 0.042)),
    plaTrussLightMat
  );
  e02Floor.position.set(0, 0.08, -0.087);
  // 10 mm grid divider ribs (separating ThingBot PCB, UBEC 6V, PS2 Rx)
  const divGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.024, 0.04));
  const divL = new THREE.Mesh(divGeo, plaAccentMat);
  divL.position.set(0.052, 0.093, -0.087);
  const divR = new THREE.Mesh(divGeo, plaAccentMat);
  divR.position.set(-0.052, 0.093, -0.087);

  // Main ThingBot PCB (center slot X-50..+50)
  const pcbBoard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.096, 0.004, 0.038)),
    pcbMat
  );
  pcbBoard.position.set(0, 0.086, -0.087);

  // 6V UBEC Regulator (left ventilated bay X=+70)
  const ubecModule = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.026, 0.014, 0.034)),
    ubecMat
  );
  ubecModule.position.set(0.07, 0.089, -0.087);

  // PS2 Wireless Receiver + Antenna (right bay X=-70, clear of aluminum)
  const ps2Module = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.028, 0.012, 0.036)),
    ps2RxMat
  );
  ps2Module.position.set(-0.07, 0.089, -0.087);
  const ps2Ant = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.001, 0.001, 0.036, 8)),
    cableMat
  );
  ps2Ant.position.set(-0.078, 0.111, -0.095);

  // Rear Drawer Faceplate + One-Hand Main Switch BẬT/TẮT (at z=-0.109, 13.5 mm clear in front of Y255 cable!)
  const e02Handle = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.176, 0.024, 0.004)),
    plaTrussDarkMat
  );
  e02Handle.position.set(0, 0.094, -0.109);
  const switchRocker = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.014, 0.014, 0.008)),
    redSwitchMat
  );
  switchRocker.position.set(0.066, 0.094, -0.113);

  electronicsDrawerGroup.add(
    e02Floor,
    divL,
    divR,
    pcbBoard,
    ubecModule,
    ps2Module,
    ps2Ant,
    e02Handle,
    switchRocker
  );

  registerGroup(electronicsGroup, 'power', 9, new THREE.Vector3(0, 0.02, -0.18));

  // =====================================================================
  // STEP 10: E03 CENTERED LOW SLIDING 2×18650 BATTERY TRAY (X0, Z16–40)
  // Slides Y190..238 (z=-0.0575..-0.1055) for exact CoM balancing X=0±8 mm
  // =====================================================================
  const batteryGroup = new THREE.Group();
  root.add(batteryGroup);

  // Fixed Center Slide Rails attached to G01 floor (X=±0.044, Z=16..34)
  const slideRailGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.016, 0.088));
  const batRailL = new THREE.Mesh(slideRailGeo, plaTrussDarkMat);
  batRailL.position.set(0.044, 0.024, -0.075);
  const batRailR = new THREE.Mesh(slideRailGeo, plaTrussDarkMat);
  batRailR.position.set(-0.044, 0.024, -0.075);
  batteryGroup.add(batRailL, batRailR);

  // Sliding Battery Sled (E03) centered at X=0
  const batterySlideGroup = new THREE.Group();
  batteryGroup.add(batterySlideGroup);

  const batTray = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.082, 0.018, 0.044)),
    plaAccentMat
  );
  batTray.position.set(0, 0.025, 0);

  // Two 18650 Cells Symmetric Around X=0
  const cellGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.065, 16)).rotateZ(Math.PI / 2);
  const cell1 = new THREE.Mesh(cellGeo, batteryMat);
  cell1.position.set(0, 0.029, -0.01);
  const cell2 = new THREE.Mesh(cellGeo, batteryMat);
  cell2.position.set(0, 0.029, 0.01);
  // Mechanical lock pin on E03
  const lockPin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.022, 10)),
    redSwitchMat
  );
  lockPin.position.set(0, 0.036, -0.024);

  batterySlideGroup.add(batTray, cell1, cell2, lockPin);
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
      // Highlighting lift when stepping assembly one-by-one (<10)
      const stepLift = activeMaxStep < 10 && order === activeMaxStep ? 0.14 : 0;
      grp.position.set(
        base.x + off.x * (curExplode + stepLift),
        base.y + off.y * (curExplode + stepLift),
        base.z + off.z * (curExplode + stepLift)
      );
    }

    // Slide-out rear Electronics Tray E02 & Centered Sliding Battery Tray E03
    curDrawer = THREE.MathUtils.damp(curDrawer, state.electronicsDrawerOut ? 1 : 0, 10, safeDt);
    electronicsDrawerGroup.position.set(0, 0, -curDrawer * 0.115);

    const batYmm = THREE.MathUtils.clamp(state.batterySlideMm || 190, 174, 206);
    const batZLocal = 0.1325 - batYmm / 1000; // Y174 -> -0.0415; Y206 -> -0.0735 (clear of Y235 winch!)
    batterySlideGroup.position.set(0, 0, batZLocal);

    // Wheels (M1/M2) + Ø60 roller & 52° conveyor cleats (M3)
    leftWheelMesh.rotation.x = state.leftWheelAngle;
    rightWheelMesh.rotation.x = state.rightWheelAngle;
    intakeRoller.rotation.x += state.m3IntakeSpin * safeDt * 18;
    lowerPulley.rotation.x += state.m3IntakeSpin * safeDt * 15;
    upperPulley.rotation.x += state.m3IntakeSpin * safeDt * 15;
    conveyorPhase = (conveyorPhase + state.m3IntakeSpin * safeDt * 1.45 + 10) % 1;

    for (let c = 0; c < conveyorCleats.length; c++) {
      const u = (conveyorPhase + c / conveyorCleats.length) % 1;
      const cleat = conveyorCleats[c];
      if (u < 0.5) {
        const s = u * 2;
        cleat.position
          .copy(lowPos)
          .addScaledVector(convVec, s)
          .addScaledVector(convNormal, 0.014);
        cleat.rotation.x = convAngle;
      } else {
        const s = 1 - (u - 0.5) * 2;
        cleat.position
          .copy(lowPos)
          .addScaledVector(convVec, s)
          .addScaledVector(convNormal, -0.014);
        cleat.rotation.x = convAngle + Math.PI;
      }
    }

    // Animated balls visibly climbing under Ø60 -> up 52° conveyor -> arcing B10 hood -> hopper!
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
          // Under Ø60 roller along B13 PET scoop (z=+0.115 -> +0.035, y=0.021 -> 0.044)
          const u = p / 0.22;
          bm.position.set(0, THREE.MathUtils.lerp(0.021, 0.045, u), THREE.MathUtils.lerp(0.112, 0.032, u));
        } else if (p < 0.82) {
          // Rising up 52° comb-cleat conveyor (lowPos -> highPos)
          const u = (p - 0.22) / 0.6;
          bm.position
            .copy(lowPos)
            .addScaledVector(convVec, u)
            .addScaledVector(convNormal, 0.024);
        } else {
          // Arcing past B10 curved hood down onto hopper pad (y=0.215 -> 0.195, z=-0.08 -> -0.03)
          const u = (p - 0.82) / 0.18;
          const arcY = 0.212 + Math.sin(u * Math.PI) * 0.018 - u * 0.016;
          bm.position.set(0, arcY, THREE.MathUtils.lerp(-0.08, -0.025, u));
        }
      } else {
        bm.visible = false;
      }
    }

    // S1 180 mm PET-lined Chute
    const chuteDeg = S1_CHUTE_ANGLES_DEG[state.s1TiltStep] ?? S1_CHUTE_ANGLES_DEG[0];
    const targetChute = THREE.MathUtils.degToRad(chuteDeg);
    const chuteLambda = targetChute > curChuteAngle ? 6.5 : 10.5;
    curChuteAngle = THREE.MathUtils.damp(curChuteAngle, targetChute, chuteLambda, safeDt);
    chutePivot.rotation.x = curChuteAngle;

    // S3 Mouth Gate (MG90S at 20 mm, height 52 mm, flips full 90° per E8!)
    curGate = THREE.MathUtils.damp(curGate, state.s3GateOpen, 15, safeDt);
    dischargeGatePivot.rotation.x = -curGate * (Math.PI / 2);

    // S4 Flag Boom (MG996R) + S2 Clamp (MG90S)
    const flagDeg = S4_FLAG_ANGLES_DEG[state.s4FlagStep] ?? S4_FLAG_ANGLES_DEG[0];
    const targetFlag = THREE.MathUtils.degToRad(flagDeg);
    curFlagAngle = THREE.MathUtils.damp(curFlagAngle, targetFlag, 8, safeDt);
    flagArmPivot.rotation.x = -curFlagAngle;
    flagClampPivot.rotation.x = curFlagAngle;

    curClamp = THREE.MathUtils.damp(curClamp, state.s2ClampOpen, 14, safeDt);
    flagClampL.position.x = 0.01 + curClamp * 0.011;
    flagClampR.position.x = -0.01 - curClamp * 0.011;
    carriedFlagGroup.visible = state.hasFlagLoaded;

    // S5 Two-Cheek Hook Arm (LEO 12° / NHẢ CÓC 2° / ĐẶT 56° / GIƠ 72°) + Detachable Saddle Hook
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

    // M4 Winch Drum + Multi-segment Dyneema Cable (passes behind E01/E02 & hopper through Y255 11 mm gap)
    winchDrum.rotation.x = state.m4WinchSpool * Math.PI * 10;
    _pWinch.set(0, 0.048, -0.1225);
    _pTailPulley.set(0, 0.495, -0.1225);
    _pComPulley.set(0, 0.505, -0.0185);
    _pDeadAnchor.set(0, 0.505, 0.004);
    _pSaddlePulley.copy(saddleHookGroup.position).add(new THREE.Vector3(0, -0.044, 0));

    const showCable = activeMaxStep >= 8 && curExplode < 0.05;
    winchCableRear.visible = showCable;
    winchCableTop.visible = showCable;
    winchCableDrop1.visible = showCable;
    winchCableDrop2.visible = showCable;
    if (showCable) {
      updateSegmentCylinder(winchCableRear, _pWinch, _pTailPulley);
      updateSegmentCylinder(winchCableTop, _pTailPulley, _pComPulley);
      updateSegmentCylinder(winchCableDrop1, _pComPulley, _pSaddlePulley);
      updateSegmentCylinder(winchCableDrop2, _pSaddlePulley, _pDeadAnchor);
    }

    // 10 Hopper Ball Slots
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
