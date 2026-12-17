import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface RobotRigState {
  explodeFactor: number; // 0..1
  /**
   * S1 1-axis rotating chute positions:
   * 0: Thu gọn / Chạy (-94° upright inside 265 mm)
   * 1: Chữa Cháy (39°, mouth z55 mm, reach +112 mm)
   * 2: Rãnh 1 (47°, mouth z38 mm, reach +96 mm, nose gap 68 mm)
   * 3: Rãnh 2 (29°, mouth z80 mm, reach +129 mm, nose gap 59 mm)
   * 4: Rãnh 3 (7°, mouth z140 mm, reach +149 mm, nose gap 40 mm, total 414 mm)
   */
  s1TiltStep: number;
  s2ClampOpen: number; // 0 closed .. 1 open
  s3GateOpen: number; // 0 closed .. 1 open
  s4FlagArmExtend: number; // 0 retracted .. 1 extended (+225 mm)
  s5HookArmAngle: number; // 0 stowed .. 1 engaged
  m3IntakeSpin: number; // -1..1
  m4WinchSpool: number; // 0..1
  hasFlagLoaded: boolean;
  carriedBallColors: Array<'orange' | 'blue'>;
  leftWheelAngle: number;
  rightWheelAngle: number;
  showRuleCage: boolean;
  xrayHopper: boolean;
  selectedSubsystem: string | null;
}

export const S1_CHUTE_ANGLES_DEG = [-94, 39, 47, 29, 7] as const;

export interface ThingBotHG1Model {
  root: THREE.Group;
  rig: {
    chassisGroup: THREE.Group;
    powerGroup: THREE.Group;
    intakeGroup: THREE.Group;
    hopperGroup: THREE.Group;
    flagArmGroup: THREE.Group;
    climberGroup: THREE.Group;
    leftWheelMesh: THREE.Group;
    rightWheelMesh: THREE.Group;
    intakeRoller: THREE.Group;
    conveyorCleats: THREE.Mesh[];
    chutePivot: THREE.Group;
    dischargeGatePivot: THREE.Group;
    flagArmPivot: THREE.Group;
    flagClampL: THREE.Mesh;
    flagClampR: THREE.Mesh;
    carriedFlagGroup: THREE.Group;
    hookArmPivot: THREE.Group;
    winchDrum: THREE.Mesh;
    winchCable: THREE.Mesh;
    ruleCageGroup: THREE.Group;
    hopperBallSlots: THREE.Mesh[];
    hopperShellMat: THREE.MeshPhysicalMaterial;
    interactableMeshes: THREE.Mesh[];
  };
  updateKinematics: (state: RobotRigState, dt: number) => void;
  dispose: () => void;
}

// Pre-allocated scratch vectors for zero-GC per-frame updates
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();

/**
 * Builds the procedural ThingBot HG-1 robot to true 1:1 meter scale:
 * - Base footprint: 275 mm (X) x 265 mm (Z)
 * - Nose faces +Z (+0.1325 m), rear faces -Z (-0.1325 m), up is +Y
 * - Ball intake: Ø56 mm roller (240 mm wide) + 46° cleated conveyor (200 mm wide, z25 -> z170) driven by M3
 * - Fixed high hopper (240x205 mm, floor z170->z152) -> 240->100 mm funnel -> S3 gate -> S1 170mm chute (pivot z162)
 * - Max height at start: ~700 mm (< 850 mm rule)
 */
export function createThingBotHG1(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): ThingBotHG1Model {
  const root = new THREE.Group();
  root.name = 'ThingBot_HG1';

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

  // Materials with explicit PBR roughness/metalness contrast (>= 0.25 delta between neighbors)
  const aluFrameMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
    })
  );
  const darkAnodizedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.72,
      roughness: 0.42,
    })
  );
  const amberAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.15,
      roughness: 0.48,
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
  const feltMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.02,
      roughness: 0.94,
    })
  );
  const siliconeFinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      metalness: 0.05,
      roughness: 0.76,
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
      metalness: 0.9,
      roughness: 0.22,
    })
  );
  const redSwitchMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.1,
      roughness: 0.45,
    })
  );
  const hopperShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.05,
      roughness: 0.12,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.88,
      ior: 1.49,
      thickness: 0.006,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const cableMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      metalness: 0.1,
      roughness: 0.68,
    })
  );

  const interactableMeshes: THREE.Mesh[] = [];
  const registerGroupForPick = (
    group: THREE.Group,
    subsystemId: string,
    explodeOffset: THREE.Vector3
  ) => {
    group.userData.subsystemId = subsystemId;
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
  // 1. CHASSIS, WHEELS (M1/M2), SKIRT & NOSE AIMING BUMPERS (P12)
  // =====================================================================
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  // Main beveled U-open aluminum baseplate (open in front center for intake tunnel)
  const plateShape = new THREE.Shape();
  const pw = 0.27 / 2;
  const pd = 0.26 / 2;
  const ch = 0.015;
  plateShape.moveTo(-pw + ch, -pd);
  plateShape.lineTo(pw - ch, -pd);
  plateShape.lineTo(pw, -pd + ch);
  plateShape.lineTo(pw, pd - ch);
  plateShape.lineTo(pw - ch, pd);
  plateShape.lineTo(-pw + ch, pd);
  plateShape.lineTo(-pw, pd - ch);
  plateShape.lineTo(-pw, -pd + ch);
  plateShape.closePath();

  const basePlateGeo = trackGeo(
    new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.005,
      bevelEnabled: true,
      bevelThickness: 0.0012,
      bevelSize: 0.0012,
      bevelSegments: 2,
    })
  );
  basePlateGeo.rotateX(Math.PI / 2);
  const basePlate = new THREE.Mesh(basePlateGeo, darkAnodizedMat);
  basePlate.position.set(0, 0.018, 0);
  chassisGroup.add(basePlate);

  // Side aluminum 15x15 L-rails
  const railGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.022, 0.26));
  const leftRail = new THREE.Mesh(railGeo, aluFrameMat);
  leftRail.position.set(-0.122, 0.029, 0);
  const rightRail = new THREE.Mesh(railGeo, aluFrameMat);
  rightRail.position.set(0.122, 0.029, 0);
  chassisGroup.add(leftRail, rightRail);

  // Rear protective skirt (7 mm off ground)
  const skirtBackGeo = trackGeo(new THREE.BoxGeometry(0.265, 0.02, 0.004));
  const skirtBack = new THREE.Mesh(skirtBackGeo, amberAccentMat);
  skirtBack.position.set(0, 0.017, -0.129);
  chassisGroup.add(skirtBack);

  // Front soft bumpers at nose (+0.132 m) + center aiming sight (vạch ngắm)
  const bumperGeo = trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.018, 16));
  bumperGeo.rotateX(Math.PI / 2);
  const bumperL = new THREE.Mesh(bumperGeo, amberAccentMat);
  bumperL.position.set(-0.12, 0.014, 0.132);
  const bumperR = new THREE.Mesh(bumperGeo, amberAccentMat);
  bumperR.position.set(0.12, 0.014, 0.132);
  const sightBarGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.003, 0.024));
  const sightBar = new THREE.Mesh(sightBarGeo, redSwitchMat);
  sightBar.position.set(0, 0.155, 0.12);
  chassisGroup.add(bumperL, bumperR, sightBar);

  // Drive Wheels (M1 Left, M2 Right) - Ø72 mm (radius 0.036 m), at Y=0.036, Z=-0.035
  const buildWheel = (side: -1 | 1) => {
    const wGroup = new THREE.Group();
    wGroup.position.set(side * 0.126, 0.036, -0.035);
    const tireGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 28));
    tireGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, rubberTireMat);
    const hubGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.024, 16));
    hubGeo.rotateZ(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, amberAccentMat);
    const spokeGeo = trackGeo(new THREE.BoxGeometry(0.026, 0.007, 0.044));
    const spoke = new THREE.Mesh(spokeGeo, darkAnodizedMat);
    const spoke2 = new THREE.Mesh(spokeGeo, darkAnodizedMat);
    spoke2.rotation.x = Math.PI / 2;
    wGroup.add(tire, hub, spoke, spoke2);
    return wGroup;
  };
  const leftWheelMesh = buildWheel(-1);
  const rightWheelMesh = buildWheel(1);
  chassisGroup.add(leftWheelMesh, rightWheelMesh);

  // TT DC Drive Motors (M1 & M2)
  const ttBodyGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.022, 0.064));
  const m1Motor = new THREE.Mesh(ttBodyGeo, amberAccentMat);
  m1Motor.position.set(-0.09, 0.036, -0.035);
  const m2Motor = new THREE.Mesh(ttBodyGeo, amberAccentMat);
  m2Motor.position.set(0.09, 0.036, -0.035);
  chassisGroup.add(m1Motor, m2Motor);

  // Passive Rear Caster Wheel (flush on Y=0)
  const casterHousingGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 16));
  const casterHousing = new THREE.Mesh(casterHousingGeo, aluFrameMat);
  casterHousing.position.set(0, 0.014, -0.112);
  const casterBallGeo = trackGeo(new THREE.SphereGeometry(0.009, 16, 12));
  const casterBall = new THREE.Mesh(casterBallGeo, brassMat);
  casterBall.position.set(0, 0.009, -0.112);
  chassisGroup.add(casterHousing, casterBall);

  registerGroupForPick(chassisGroup, 'chassis', new THREE.Vector3(0, -0.06, 0));

  // =====================================================================
  // 2. POWER, 2x 18650 BATTERY TRAY, THINGBOT PCB & MAIN SWITCH
  // =====================================================================
  const powerGroup = new THREE.Group();
  root.add(powerGroup);

  const trayGeo = trackGeo(new THREE.BoxGeometry(0.082, 0.02, 0.07));
  const batTray = new THREE.Mesh(trayGeo, darkAnodizedMat);
  batTray.position.set(0, 0.03, -0.072);
  powerGroup.add(batTray);

  const cellGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.065, 16));
  cellGeo.rotateZ(Math.PI / 2);
  const cell1 = new THREE.Mesh(cellGeo, batteryMat);
  cell1.position.set(0, 0.034, -0.083);
  const cell2 = new THREE.Mesh(cellGeo, batteryMat);
  cell2.position.set(0, 0.034, -0.061);
  powerGroup.add(cell1, cell2);

  // ThingBot PCB mounted on standoffs beneath the high hopper (safe clearance)
  const standoffGeo = trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.028, 8));
  [
    [-0.045, -0.102],
    [0.045, -0.102],
    [-0.045, -0.035],
    [0.045, -0.035],
  ].forEach(([sx, sz]) => {
    const st = new THREE.Mesh(standoffGeo, brassMat);
    st.position.set(sx, 0.044, sz);
    powerGroup.add(st);
  });

  const pcbGeo = trackGeo(new THREE.BoxGeometry(0.108, 0.004, 0.078));
  const pcbBoard = new THREE.Mesh(pcbGeo, pcbMat);
  pcbBoard.position.set(0, 0.06, -0.068);
  powerGroup.add(pcbBoard);

  // Accessible Main Power Switch on rear-left rail
  const switchBaseGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.022, 0.022));
  const switchBase = new THREE.Mesh(switchBaseGeo, darkAnodizedMat);
  switchBase.position.set(-0.102, 0.068, -0.115);
  const switchRockerGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.012, 0.016));
  const switchRocker = new THREE.Mesh(switchRockerGeo, redSwitchMat);
  switchRocker.position.set(-0.102, 0.08, -0.115);
  switchRocker.rotation.x = 0.25;
  powerGroup.add(switchBase, switchRocker);

  registerGroupForPick(powerGroup, 'power', new THREE.Vector3(-0.13, 0.08, -0.08));

  // =====================================================================
  // 3. FRONT Ø56 SCOOP ROLLER + 46° CLEATED CONVEYOR BELT (SINGLE M3)
  // =====================================================================
  const intakeGroup = new THREE.Group();
  root.add(intakeGroup);

  // Thin 1 mm mica/PET scoop lip (230 mm wide, 2-4 mm off floor)
  const scoopLipGeo = trackGeo(new THREE.BoxGeometry(0.23, 0.002, 0.044));
  const scoopLip = new THREE.Mesh(scoopLipGeo, hopperShellMat);
  scoopLip.position.set(0, 0.004, 0.112);
  intakeGroup.add(scoopLip);

  // Ø56 mm Front Intake Roller (240 mm wide, Ø32 core + 6 silicone paddles, axis at z=+0.105, y=0.032)
  const intakeRoller = new THREE.Group();
  intakeRoller.position.set(0, 0.032, 0.105);
  const coreGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 18));
  coreGeo.rotateZ(Math.PI / 2);
  const coreMesh = new THREE.Mesh(coreGeo, darkAnodizedMat);
  intakeRoller.add(coreMesh);

  const finGeo = trackGeo(new THREE.BoxGeometry(0.236, 0.012, 0.003));
  for (let f = 0; f < 6; f++) {
    const fin = new THREE.Mesh(finGeo, siliconeFinMat);
    const angle = (f * Math.PI) / 3;
    fin.position.set(0, Math.sin(angle) * 0.022, Math.cos(angle) * 0.022);
    fin.rotation.x = -angle;
    intakeRoller.add(fin);
  }
  intakeGroup.add(intakeRoller);

  // 46° Cleated Conveyor: width 200 mm, lower axis (y=0.025, z=+0.072), upper axis (y=0.175, z=-0.072)
  const lowPos = new THREE.Vector3(0, 0.025, 0.072);
  const highPos = new THREE.Vector3(0, 0.175, -0.072);
  const convVec = highPos.clone().sub(lowPos);
  const convLen = convVec.length(); // ~0.208 m (202-208 mm)
  const convAngle = Math.atan2(convVec.y, -convVec.z); // ~46.1 deg
  const convMid = lowPos.clone().add(highPos).multiplyScalar(0.5);

  const pulleyGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.204, 18));
  pulleyGeo.rotateZ(Math.PI / 2);
  const lowerPulley = new THREE.Mesh(pulleyGeo, aluFrameMat);
  lowerPulley.position.copy(lowPos);
  const upperPulley = new THREE.Mesh(pulleyGeo, aluFrameMat);
  upperPulley.position.copy(highPos);
  intakeGroup.add(lowerPulley, upperPulley);

  // Side mica cheek guides (205 mm inner gap, 55 mm tall) along the 46° ramp
  const convCheekGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.068, convLen + 0.04));
  const convCheekL = new THREE.Mesh(convCheekGeo, hopperShellMat);
  convCheekL.position.set(-0.104, convMid.y + 0.016, convMid.z);
  convCheekL.rotation.x = convAngle;
  const convCheekR = new THREE.Mesh(convCheekGeo, hopperShellMat);
  convCheekR.position.set(0.104, convMid.y + 0.016, convMid.z);
  convCheekR.rotation.x = convAngle;
  intakeGroup.add(convCheekL, convCheekR);

  // Dual round drive belts (left/right edges at x=±0.092) + center guide bed
  const beltBedGeo = trackGeo(new THREE.BoxGeometry(0.196, 0.006, convLen));
  const beltBed = new THREE.Mesh(beltBedGeo, darkAnodizedMat);
  beltBed.position.copy(convMid);
  beltBed.rotation.x = convAngle;
  intakeGroup.add(beltBed);

  const roundBeltGeo = trackGeo(new THREE.BoxGeometry(0.006, 0.028, convLen));
  const roundBeltL = new THREE.Mesh(roundBeltGeo, amberAccentMat);
  roundBeltL.position.set(-0.094, convMid.y, convMid.z);
  roundBeltL.rotation.x = convAngle;
  const roundBeltR = new THREE.Mesh(roundBeltGeo, amberAccentMat);
  roundBeltR.position.set(0.094, convMid.y, convMid.z);
  roundBeltR.rotation.x = convAngle;
  intakeGroup.add(roundBeltL, roundBeltR);

  // Link drive belt from lower conveyor pulley (z=0.072) to Ø56 front roller (z=0.105)
  const linkBeltGeo = trackGeo(new THREE.BoxGeometry(0.005, 0.016, 0.042));
  const linkBelt = new THREE.Mesh(linkBeltGeo, amberAccentMat);
  linkBelt.position.set(-0.112, 0.029, 0.088);
  linkBelt.rotation.x = -0.2;
  intakeGroup.add(linkBelt);

  // 8 animated horizontal cleats (18 mm tall, spaced ~52 mm along belt)
  const conveyorCleats: THREE.Mesh[] = [];
  const cleatGeo = trackGeo(new THREE.BoxGeometry(0.186, 0.018, 0.004));
  for (let c = 0; c < 8; c++) {
    const cleat = new THREE.Mesh(cleatGeo, siliconeFinMat);
    intakeGroup.add(cleat);
    conveyorCleats.push(cleat);
  }

  // Single M3 DC Motor mounted at upper conveyor pulley
  const m3Motor = new THREE.Mesh(ttBodyGeo, amberAccentMat);
  m3Motor.position.set(-0.108, 0.178, -0.072);
  intakeGroup.add(m3Motor);

  registerGroupForPick(intakeGroup, 'intake', new THREE.Vector3(0, 0.03, 0.18));

  // =====================================================================
  // 4. FIXED HIGH HOPPER (z152-170), 240->100 FUNNEL, S3 GATE & S1 CHUTE
  // =====================================================================
  const hopperGroup = new THREE.Group();
  root.add(hopperGroup);

  // Rigid aluminum L-uprights supporting fixed high hopper (no servo load!)
  const colGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.145, 0.016));
  [
    [-0.122, -0.105],
    [0.122, -0.105],
    [-0.122, 0.068],
    [0.122, 0.068],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(colGeo, aluFrameMat);
    col.position.set(cx, 0.105, cz);
    hopperGroup.add(col);
  });

  // Fixed sloped hopper floor: rear z=-0.115 at y=0.170 -> front z=+0.068 at y=0.152 (~5.6 deg)
  const hopFloorGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.004, 0.185));
  const hopFloor = new THREE.Mesh(hopFloorGeo, hopperShellMat);
  hopFloor.position.set(0, 0.161, -0.023);
  hopFloor.rotation.x = THREE.MathUtils.degToRad(5.6);
  hopperGroup.add(hopFloor);

  // Hopper clear side walls (52 mm high) + rear stop baffle (prevents belt bounce-out)
  const hopSideGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.056, 0.185));
  const hopSideL = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideL.position.set(-0.12, 0.189, -0.023);
  const hopSideR = new THREE.Mesh(hopSideGeo, hopperShellMat);
  hopSideR.position.set(0.12, 0.189, -0.023);
  const hopBackGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.064, 0.004));
  const hopBack = new THREE.Mesh(hopBackGeo, hopperShellMat);
  hopBack.position.set(0, 0.2, -0.116);
  hopperGroup.add(hopSideL, hopSideR, hopBack);

  // Funnel tapering 240 -> 100 mm over 45 mm (z=+0.068 to +0.1125)
  const funnelFloorGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.004, 0.048));
  const funnelFloor = new THREE.Mesh(funnelFloorGeo, hopperShellMat);
  funnelFloor.position.set(0, 0.15, 0.09);
  funnelFloor.rotation.x = THREE.MathUtils.degToRad(6);
  const funnelWallGeo = trackGeo(new THREE.BoxGeometry(0.004, 0.052, 0.084));
  const funnelWallL = new THREE.Mesh(funnelWallGeo, amberAccentMat);
  funnelWallL.position.set(-0.085, 0.178, 0.09);
  funnelWallL.rotation.y = THREE.MathUtils.degToRad(56);
  const funnelWallR = new THREE.Mesh(funnelWallGeo, amberAccentMat);
  funnelWallR.position.set(0.085, 0.178, 0.09);
  funnelWallR.rotation.y = -THREE.MathUtils.degToRad(56);
  hopperGroup.add(funnelFloor, funnelWallL, funnelWallR);

  // S3 Metering Gate (104 x 55 mm) at 100 mm funnel exit (z=+0.110)
  const dischargeGatePivot = new THREE.Group();
  dischargeGatePivot.position.set(0, 0.204, 0.11);
  const gatePlateGeo = trackGeo(new THREE.BoxGeometry(0.104, 0.054, 0.004));
  const gatePlate = new THREE.Mesh(gatePlateGeo, redSwitchMat);
  gatePlate.position.set(0, -0.027, 0);
  dischargeGatePivot.add(gatePlate);
  hopperGroup.add(dischargeGatePivot);

  // Small S3 Servo on right funnel bracket
  const s3ServoGeo = trackGeo(new THREE.BoxGeometry(0.016, 0.028, 0.028));
  const s3Servo = new THREE.Mesh(s3ServoGeo, darkAnodizedMat);
  s3Servo.position.set(0.068, 0.194, 0.11);
  hopperGroup.add(s3Servo);

  // S1 Servo + 3-hole adjustment bracket (150 / 162 / 175 mm) on left side
  const s1BracketGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.042, 0.024));
  const s1BracketL = new THREE.Mesh(s1BracketGeo, aluFrameMat);
  s1BracketL.position.set(-0.062, 0.162, 0.1125);
  const s1BracketR = new THREE.Mesh(s1BracketGeo, aluFrameMat);
  s1BracketR.position.set(0.062, 0.162, 0.1125);
  const s1ServoGeo = trackGeo(new THREE.BoxGeometry(0.02, 0.036, 0.036));
  const s1Servo = new THREE.Mesh(s1ServoGeo, darkAnodizedMat);
  s1Servo.position.set(-0.078, 0.162, 0.088);
  hopperGroup.add(s1BracketL, s1BracketR, s1Servo);

  // S1 1-Axis Lightweight Rotating Chute (pivot at z=+0.1125 [20mm behind nose], y=0.162, length 170 mm)
  const chutePivot = new THREE.Group();
  chutePivot.position.set(0, 0.162, 0.1125);
  hopperGroup.add(chutePivot);

  const chuteBaseGeo = trackGeo(new THREE.BoxGeometry(0.104, 0.003, 0.17));
  const chuteBase = new THREE.Mesh(chuteBaseGeo, hopperShellMat);
  chuteBase.position.set(0, -0.002, 0.085);
  // Thin felt liner on chute floor
  const feltGeo = trackGeo(new THREE.BoxGeometry(0.098, 0.002, 0.164));
  const feltLiner = new THREE.Mesh(feltGeo, feltMat);
  feltLiner.position.set(0, 0.0005, 0.085);
  // Two 3 mm deceleration ribs in last 1/3 of chute
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.096, 0.0035, 0.004));
  const rib1 = new THREE.Mesh(ribGeo, amberAccentMat);
  rib1.position.set(0, 0.003, 0.118);
  const rib2 = new THREE.Mesh(ribGeo, amberAccentMat);
  rib2.position.set(0, 0.003, 0.148);

  // 28 mm chute side walls
  const chuteWallGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.028, 0.17));
  const chuteWallL = new THREE.Mesh(chuteWallGeo, amberAccentMat);
  chuteWallL.position.set(-0.051, 0.014, 0.085);
  const chuteWallR = new THREE.Mesh(chuteWallGeo, amberAccentMat);
  chuteWallR.position.set(0.051, 0.014, 0.085);
  chutePivot.add(chuteBase, feltLiner, rib1, rib2, chuteWallL, chuteWallR);

  // 12 Visual Ball Slots arranged inside the fixed sloped hopper (front to back)
  const hopperBallSlots: THREE.Mesh[] = [];
  const slotBallGeo = trackGeo(new THREE.SphereGeometry(0.0195, 16, 12));
  for (let i = 0; i < 12; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4) % 3; // 0 = front near funnel, 2 = rear
    const bMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        roughness: 0.3,
        metalness: 0.05,
      })
    );
    const bMesh = new THREE.Mesh(slotBallGeo, bMat);
    const slotZ = 0.042 - row * 0.052;
    const floorAtZ = 0.155 + (0.042 - slotZ) * 0.098;
    bMesh.position.set(-0.068 + col * 0.045, floorAtZ + 0.02, slotZ);
    bMesh.visible = false;
    hopperGroup.add(bMesh);
    hopperBallSlots.push(bMesh);
  }

  registerGroupForPick(hopperGroup, 'hopper', new THREE.Vector3(0, 0.18, 0.04));

  // =====================================================================
  // 5. SIDE FLAG ARM (S4), CLAMP (S2) & CONICAL-BASE TEAM FLAG
  // =====================================================================
  const flagArmGroup = new THREE.Group();
  root.add(flagArmGroup);

  const flagBaseGeo = trackGeo(new THREE.BoxGeometry(0.022, 0.055, 0.042));
  const flagBase = new THREE.Mesh(flagBaseGeo, darkAnodizedMat);
  flagBase.position.set(0.129, 0.09, 0.055);
  flagArmGroup.add(flagBase);

  const flagArmPivot = new THREE.Group();
  flagArmPivot.position.set(0.129, 0.115, 0.055);
  flagArmGroup.add(flagArmPivot);

  const flagBoomGeo = trackGeo(new THREE.BoxGeometry(0.012, 0.014, 0.285));
  const flagBoom = new THREE.Mesh(flagBoomGeo, aluFrameMat);
  flagBoom.position.set(0, 0.142, 0);
  flagBoom.rotation.x = Math.PI / 2;
  flagArmPivot.add(flagBoom);

  const clampGeo = trackGeo(new THREE.BoxGeometry(0.008, 0.022, 0.032));
  const flagClampL = new THREE.Mesh(clampGeo, amberAccentMat);
  flagClampL.position.set(-0.012, 0.286, 0.015);
  const flagClampR = new THREE.Mesh(clampGeo, amberAccentMat);
  flagClampR.position.set(0.012, 0.286, 0.015);
  flagArmPivot.add(flagClampL, flagClampR);

  const carriedFlagGroup = new THREE.Group();
  carriedFlagGroup.position.set(0, 0.286, 0.022);
  const conePts = [
    new THREE.Vector2(0, -0.022),
    new THREE.Vector2(0.014, -0.022),
    new THREE.Vector2(0.019, 0.015),
    new THREE.Vector2(0.004, 0.018),
    new THREE.Vector2(0.004, 0.125),
    new THREE.Vector2(0, 0.125),
  ];
  const flagBaseLathe = trackGeo(new THREE.LatheGeometry(conePts, 20));
  const flagConeMesh = new THREE.Mesh(flagBaseLathe, brassMat);
  const pennantGeo = trackGeo(new THREE.BoxGeometry(0.003, 0.05, 0.075));
  const pennantMesh = new THREE.Mesh(pennantGeo, redSwitchMat);
  pennantMesh.position.set(0, 0.095, 0.038);
  carriedFlagGroup.add(flagConeMesh, pennantMesh);
  flagArmPivot.add(carriedFlagGroup);

  registerGroupForPick(flagArmGroup, 'flagArm', new THREE.Vector3(0.18, 0.08, 0.08));

  // =====================================================================
  // 6. FIRE-LADDER CLIMBER: LOW WINCH (M4), TALL HOOK BOOM (S5) & CABLE
  // =====================================================================
  const climberGroup = new THREE.Group();
  root.add(climberGroup);

  const winchBracketGeo = trackGeo(new THREE.BoxGeometry(0.075, 0.04, 0.052));
  const winchBracket = new THREE.Mesh(winchBracketGeo, darkAnodizedMat);
  winchBracket.position.set(0.045, 0.046, -0.102);
  climberGroup.add(winchBracket);

  const drumGeo = trackGeo(new THREE.CylinderGeometry(0.0125, 0.0125, 0.038, 18));
  drumGeo.rotateZ(Math.PI / 2);
  const winchDrum = new THREE.Mesh(drumGeo, brassMat);
  winchDrum.position.set(0.045, 0.048, -0.102);
  climberGroup.add(winchDrum);

  const mastBaseGeo = trackGeo(new THREE.BoxGeometry(0.048, 0.095, 0.028));
  const mastBase = new THREE.Mesh(mastBaseGeo, aluFrameMat);
  mastBase.position.set(0, 0.068, -0.12);
  climberGroup.add(mastBase);

  const hookArmPivot = new THREE.Group();
  hookArmPivot.position.set(0, 0.11, -0.12);
  climberGroup.add(hookArmPivot);

  const boomBeamGeo = trackGeo(new THREE.BoxGeometry(0.018, 0.56, 0.018));
  const boomBeam = new THREE.Mesh(boomBeamGeo, aluFrameMat);
  boomBeam.position.set(0, 0.28, 0);
  hookArmPivot.add(boomBeam);

  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.555, 0),
    new THREE.Vector3(0, 0.595, 0.01),
    new THREE.Vector3(0, 0.612, 0.038),
    new THREE.Vector3(0, 0.588, 0.056),
    new THREE.Vector3(0, 0.562, 0.044),
  ]);
  const hookTubeGeo = trackGeo(new THREE.TubeGeometry(hookCurve, 24, 0.007, 10, false));
  const hookHead = new THREE.Mesh(hookTubeGeo, amberAccentMat);
  hookArmPivot.add(hookHead);

  const rollerGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.022, 12));
  rollerGeo.rotateZ(Math.PI / 2);
  const hookRoller1 = new THREE.Mesh(rollerGeo, brassMat);
  hookRoller1.position.set(0, 0.596, 0.028);
  hookArmPivot.add(hookRoller1);

  const cableGeo = trackGeo(new THREE.CylinderGeometry(0.002, 0.002, 1, 8));
  const winchCable = new THREE.Mesh(cableGeo, cableMat);
  climberGroup.add(winchCable);

  registerGroupForPick(climberGroup, 'climber', new THREE.Vector3(0, 0.14, -0.18));

  // =====================================================================
  // 7. COMPETITION RULE BOUNDING CAGE (300 x 300 x 850 mm + 500 mm EXT)
  // =====================================================================
  const ruleCageGroup = new THREE.Group();
  root.add(ruleCageGroup);

  const cageMat = trackMat(
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
  );
  const startBoxGeo = trackGeo(new THREE.BoxGeometry(0.3, 0.85, 0.3));
  const startEdges = trackGeo(new THREE.EdgesGeometry(startBoxGeo));
  const startCage = new THREE.LineSegments(startEdges, cageMat);
  startCage.position.set(0, 0.425, 0);
  ruleCageGroup.add(startCage);

  const extMat = trackMat(
    new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 })
  );
  const extBoxGeo = trackGeo(new THREE.BoxGeometry(0.3, 0.55, 0.5));
  const extEdges = trackGeo(new THREE.EdgesGeometry(extBoxGeo));
  const extCage = new THREE.LineSegments(extEdges, extMat);
  extCage.position.set(0, 0.275, 0.1);
  ruleCageGroup.add(extCage);
  ruleCageGroup.visible = false;

  // =====================================================================
  // KINEMATICS UPDATE (SMOOTHLY DAMPED, ZERO-GC)
  // =====================================================================
  let curChuteAngle = THREE.MathUtils.degToRad(S1_CHUTE_ANGLES_DEG[0]);
  let curGate = 0;
  let curFlag = 0;
  let curClamp = 0;
  let curHook = 0;
  let curExplode = 0;
  let conveyorPhase = 0;

  // Precomputed tangent/normal along 46° conveyor for cleat loop animation
  const convDir = convVec.clone().normalize(); // along belt from low to high
  const convNormal = new THREE.Vector3(0, convDir.z * -1, convDir.y); // perpendicular up-outward
  // Wait: in YZ plane, convVec = (0, +0.150, -0.144). Upward outward normal has +Y, +Z:
  convNormal.set(0, -convDir.z, convDir.y).normalize();

  const updateKinematics = (state: RobotRigState, dt: number) => {
    const safeDt = Math.min(dt, 0.05);
    const lambda = 12;

    curExplode = THREE.MathUtils.damp(curExplode, state.explodeFactor, 8, safeDt);
    const groups = [chassisGroup, powerGroup, intakeGroup, hopperGroup, flagArmGroup, climberGroup];
    for (const grp of groups) {
      const base = grp.userData.basePos as THREE.Vector3;
      const off = grp.userData.explodeOffset as THREE.Vector3;
      grp.position.set(
        base.x + off.x * curExplode,
        base.y + off.y * curExplode,
        base.z + off.z * curExplode
      );
    }

    // Wheels & Ø56 roller + 46° belt cleat loop spin (single M3)
    leftWheelMesh.rotation.x = state.leftWheelAngle;
    rightWheelMesh.rotation.x = state.rightWheelAngle;
    intakeRoller.rotation.x += state.m3IntakeSpin * safeDt * 16;
    lowerPulley.rotation.x += state.m3IntakeSpin * safeDt * 14;
    upperPulley.rotation.x += state.m3IntakeSpin * safeDt * 14;
    conveyorPhase = (conveyorPhase + state.m3IntakeSpin * safeDt * 1.45 + 10) % 1;

    // Position 8 cleats cleanly around top carry face (0..0.5) & bottom return face (0.5..1)
    for (let c = 0; c < conveyorCleats.length; c++) {
      const u = (conveyorPhase + c / conveyorCleats.length) % 1;
      const cleat = conveyorCleats[c];
      if (u < 0.5) {
        const s = u * 2; // 0 (low) -> 1 (high)
        cleat.position
          .copy(lowPos)
          .addScaledVector(convVec, s)
          .addScaledVector(convNormal, 0.014);
        cleat.rotation.x = convAngle;
      } else {
        const s = 1 - (u - 0.5) * 2; // 1 (high) -> 0 (low)
        cleat.position
          .copy(lowPos)
          .addScaledVector(convVec, s)
          .addScaledVector(convNormal, -0.014);
        cleat.rotation.x = convAngle + Math.PI;
      }
    }

    // S1 1-Axis Lightweight Chute Rotation
    const deg = S1_CHUTE_ANGLES_DEG[state.s1TiltStep] ?? S1_CHUTE_ANGLES_DEG[0];
    const targetChute = THREE.MathUtils.degToRad(deg);
    curChuteAngle = THREE.MathUtils.damp(curChuteAngle, targetChute, lambda, safeDt);
    chutePivot.rotation.x = curChuteAngle;

    // S3 Metering Gate (0..1)
    curGate = THREE.MathUtils.damp(curGate, state.s3GateOpen, lambda, safeDt);
    dischargeGatePivot.rotation.x = -curGate * 1.05;

    // S4 Flag Arm
    curFlag = THREE.MathUtils.damp(curFlag, state.s4FlagArmExtend, lambda, safeDt);
    flagArmPivot.rotation.x = curFlag * (Math.PI / 2 - 0.05);

    // S2 Clamp
    curClamp = THREE.MathUtils.damp(curClamp, state.s2ClampOpen, lambda, safeDt);
    flagClampL.position.x = -0.012 - curClamp * 0.014;
    flagClampR.position.x = 0.012 + curClamp * 0.014;
    carriedFlagGroup.visible = state.hasFlagLoaded;

    // S5 Hook Boom angle
    curHook = THREE.MathUtils.damp(curHook, state.s5HookArmAngle, lambda, safeDt);
    hookArmPivot.rotation.x = curHook * 0.24;

    // M4 Winch Drum + dynamic cable alignment
    winchDrum.rotation.x = state.m4WinchSpool * Math.PI * 6;
    _v1.set(0, 0.048, -0.102);
    _v2.set(
      0,
      0.11 + Math.cos(hookArmPivot.rotation.x) * 0.42,
      -0.12 + Math.sin(hookArmPivot.rotation.x) * 0.42
    );
    const dist = _v1.distanceTo(_v2);
    winchCable.position.copy(_v1).add(_v2).multiplyScalar(0.5);
    winchCable.scale.set(1, dist, 1);
    winchCable.lookAt(_v2);
    winchCable.rotateX(Math.PI / 2);

    // Hopper balls visibility
    for (let i = 0; i < 12; i++) {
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

    // Rule cage & Hopper X-ray
    ruleCageGroup.visible = state.showRuleCage;
    hopperShellMat.opacity = state.xrayHopper ? 0.22 : isSoftwareGl ? 0.34 : 0.88;
  };

  return {
    root,
    rig: {
      chassisGroup,
      powerGroup,
      intakeGroup,
      hopperGroup,
      flagArmGroup,
      climberGroup,
      leftWheelMesh,
      rightWheelMesh,
      intakeRoller,
      conveyorCleats,
      chutePivot,
      dischargeGatePivot,
      flagArmPivot,
      flagClampL,
      flagClampR,
      carriedFlagGroup,
      hookArmPivot,
      winchDrum,
      winchCable,
      ruleCageGroup,
      hopperBallSlots,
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
